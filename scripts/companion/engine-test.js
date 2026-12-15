// Tests of the companion's math engine (site/engine.js).
//
//   node scripts/companion/engine-test.js
//
// Exit status 1 if a test fails.  build.py runs it before building.

import * as E from "./site/engine.js";
import { compile, fmt, wordsOf } from "./site/explore.js";
import { untex } from "./site/core.js";
import { figureOf, hasFigure, namesOf as figureNames, bestAngle, primitive, wholeRoot, exactRoot } from "./site/figures.js";
import { CONSTRUCT, checkConstruction } from "./site/construct.js";
import { masteryMap, topicState, weight, evidenceText, firstAttempts } from "./site/mastery.js";
import { shuffledOrder, presentChoices } from "./site/shuffle.js";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// node engine-test.js --activities < activities.json: the words of each
// Predict–Explore–Explain activity (wordsOf), as JSON, for content-test.py.
if (process.argv[2] === "--activities") {
    const acts = JSON.parse(readFileSync(0, "utf-8"));
    const out = {};
    for (const act of acts) {
        try { out[act.id] = wordsOf(act); } catch (error) { out[act.id] = { error: String(error && error.message) }; }
    }
    process.stdout.write(JSON.stringify(out));
    process.exitCode = 0;
} else {
    await tests();
}

async function tests() {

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
ok(E.explorerParam(M("[1/3 1/2; 2/3 1]")) === "1/3,1/2:2/3,1", "explorer parameter keeps fractions exact");
ok(E.explorerParam(M("[1/100000 0; 0 1]")) === "1/100000,0:0,1", "explorer parameter keeps a tiny entry");
ok(E.explorerParam(M("[-0.5 2]")) === "-1/2,2", "explorer parameter writes decimals as fractions");
ok(E.explorerVector(E.parseVector("3, -2/6")) === "3,-1/3", "explorer input vector stays exact");

// the matrix editor writes an empty entry as "?"
try { E.parseMatrix("[1 ?; 0 1]"); ok(false, "empty entry"); } catch (error) { ok(error instanceof E.InputError && /still empty/.test(error.message), "empty entry is a format problem"); }
try { E.parseSteps("[1 2; 3 4] ->\n[1 2; 0 ?]"); ok(false, "empty entry in a step"); } catch (error) { ok(error instanceof E.InputError && /^Step 1:/.test(error.message), "empty entry in a step names it as checkSteps does"); }
try { E.parseSteps("[1 ?; 3 4] -> [1 2; 0 1]"); ok(false, "empty entry in the first matrix"); } catch (error) { ok(/^The matrix you started with:/.test(error.message), "the first matrix is not a step"); }

// the formulas of Predict–Explore–Explain (explore.js; content.py accepts the same)
const at = (text, env = {}) => compile(text)(env);
ok(Math.abs(at("cos(t*deg)", { t: 60 }) - 0.5) < 1e-12, "formula: cos in degrees");
ok(at("-2^2") === -4 && at("2^-1") === 0.5 && at("2**3") === 8, "formula: powers and signs as in Python");
ok(at("(1 - m^2)/(1 + m^2)", { m: 1 }) === 0 && at("2*m/(1+m^2)", { m: 1 }) === 1, "formula: the reflection in y = x");
ok(Math.abs(at("sqrt(abs(-4)) + tan(pi/4)") - 3) < 1e-12, "formula: functions and pi");
throws(() => compile("1 +"), "formula: unfinished");
throws(() => compile("sin(1"), "formula: missing parenthesis");
throws(() => compile("2 $ 3"), "formula: unknown symbol");
throws(() => at("k + 1", {}), "formula: a name that is not a slider");
ok(fmt(-0.0004) === "0" && fmt(1.23456) === "1.235" && fmt(-2) === "\u22122", "number display");

// the mastery map (mastery.js)
{
    const DAY = 864e5, now = Date.UTC(2027, 0, 20);
    const content = {
        topics: [{ key: "a", section: "s1", practice: ["special/rotation"] }, { key: "b", section: "s1" }, { key: "c", section: "s2" }],
        quiz: [{ id: "a1", topic: "a", level: 1 }, { id: "a2", topic: "a", level: 2 }, { id: "a3", topic: "a", level: 1 },
               { id: "b1", topic: "b", level: 1 }, { id: "b2", topic: "b", level: 2 }, { id: "c1", topic: "c", level: 1 }],
        explore: [],
    };
    const q = (id, topic, lv, r, daysAgo) => ({ q: id, topic, lv, r, t: now - daysAgo * DAY });
    const pr = (f, r, daysAgo) => ({ p: "special", f, r, t: now - daysAgo * DAY });
    const map = (log, extra = {}) => masteryMap(Object.assign({ log, answered: {}, quiz: {}, practice: {} }, extra), content, { now });
    const state = (log, extra) => Object.fromEntries(map(log, extra).rows.map((r) => [r.topic.key, r.state]));
    const row = (log, key) => map(log).rows.find((r) => r.topic.key === key);
    ok(state([]).a === "new" && state([]).c === "new", "mastery: no answers, not started");
    ok(state([q("a1", "a", 1, 1, 0)]).a === "developing", "mastery: one right answer, developing");
    ok(state([q("a1", "a", 1, 0, 0)]).a === "review", "mastery: one miss, review next");
    // second review, issue 2: repeated answers to one question are not independent evidence
    ok(state([q("a2", "a", 2, 1, 1), q("a2", "a", 2, 1, 0)]).a === "developing", "mastery: the same harder question right twice is not mastery");
    ok(state([q("a2", "a", 2, 1, 3), q("a2", "a", 2, 1, 2), q("a2", "a", 2, 1, 1), q("a2", "a", 2, 1, 0)]).a === "developing", "mastery: nor four times");
    ok(row([q("a2", "a", 2, 1, 1), q("a2", "a", 2, 1, 0)], "a").facts.n === 1 && row([q("a2", "a", 2, 1, 1), q("a2", "a", 2, 1, 0)], "a").facts.repeats === 1, "mastery: a repeated question counts once, and the repeat is noted");
    ok(state([q("a1", "a", 1, 1, 0), q("a2", "a", 2, 1, 0)]).a === "developing", "mastery: two different questions are not yet enough when more exist");
    ok(state([q("a1", "a", 1, 1, 0), q("a2", "a", 2, 1, 0), pr("rotation", 1, 0)]).a === "demonstrated", "mastery: three different items right, a harder one among them, is mastery");
    ok(state([q("a1", "a", 1, 1, 0), q("a3", "a", 1, 1, 0), pr("rotation", 1, 0)]).a === "developing", "mastery: no harder question right yet, developing");
    ok(state([q("b1", "b", 1, 1, 0), q("b2", "b", 2, 1, 0)]).b === "demonstrated", "mastery: a topic with only two questions needs both");
    ok(state([pr("rotation", 1, 2), pr("rotation", 1, 1), pr("rotation", 1, 0), q("a2", "a", 2, 1, 0)]).a === "demonstrated", "mastery: practice problems are new items each time");
    ok(state([pr("shear", 1, 0)]).a === "new", "mastery: practice counts for its family's topic only");
    // retention: right first attempts on different items a week apart
    const recent = row([q("a1", "a", 1, 1, 0), q("a2", "a", 2, 1, 0), pr("rotation", 1, 0)], "a");
    const kept = row([q("a1", "a", 1, 1, 9), q("a2", "a", 2, 1, 0), pr("rotation", 1, 0)], "a");
    ok(recent.state === "demonstrated" && recent.notes.some((n) => /shown recently/.test(n)) && !recent.facts.keptDays, "mastery: demonstrated today is shown as recent");
    ok(kept.state === "demonstrated" && kept.facts.keptDays === 9 && kept.notes.some((n) => /kept/.test(n)), "mastery: right again on a new item 9 days later is kept");
    ok(row([q("a1", "a", 1, 1, 0), q("a1", "a", 1, 1, 0)], "a").facts.keptDays === 0, "mastery: the same question again does not show retention");
    // corrections, reveals and the latest answer
    ok(row([q("a1", "a", 1, 0, 0), { q: "a1", topic: "a", c: 1, t: now }], "a").facts.corrected === 1, "mastery: a miss put right is recorded as corrected");
    ok(row([q("a1", "a", 1, 0, 1), { q: "a1", topic: "a", rv: 1, t: now - DAY }, q("a1", "a", 1, 1, 0)], "a").facts.corrected === 0, "mastery: a right answer after the answer was revealed is not a correction");
    ok(state([q("a1", "a", 1, 1, 1), q("a1", "a", 1, 0, 0)]).a === "review", "mastery: a question missed when asked again puts the topic back to review");
    ok(state([q("a1", "a", 1, 1, 1), q("a2", "a", 2, 1, 1), pr("rotation", 1, 1), q("a3", "a", 1, 0, 0)]).a === "review", "mastery: the latest answer missed, review next");
    ok(state([q("a1", "a", 1, 1, 1), q("a2", "a", 2, 1, 1), pr("rotation", 1, 1), q("a3", "a", 1, 0, 0), { q: "a3", topic: "a", c: 1, t: now }]).a !== "review", "mastery: a miss put right takes the topic out of review");
    ok(state([q("a1", "a", 1, 1, 90), q("a2", "a", 2, 1, 90), pr("rotation", 1, 90)]).a === "developing", "mastery: right long ago, developing again");
    ok(row([q("a1", "a", 1, 1, 90), q("a2", "a", 2, 1, 90), pr("rotation", 1, 90)], "a").notes.some((n) => /a while ago/.test(n)), "mastery: says when it is only the age");
    ok(Math.abs(weight(now - 21 * DAY, now) - 0.5) < 1e-9 && weight(now - 400 * DAY, now) === 0.35 && weight(0, now) === 0.35, "mastery: the weight halves in 21 days, never below 0.35");
    ok(row([q("a1", "a", 1, 0, 3), q("a2", "a", 2, 1, 2), q("a3", "a", 1, 1, 1)], "a").notes.some((n) => /improving/.test(n)), "mastery: improving after a miss");
    // answers recorded before the log, including the older "2" for put right
    ok(state([], { answered: { b1: 0 }, quiz: { b: { right: 0, wrong: 1, last: now } } }).b === "review", "mastery: answers recorded before the log still count");
    ok(map([], { answered: { b1: 2 }, quiz: { b: { right: 0, wrong: 1, corrected: 1, last: now } } }).rows.find((r) => r.topic.key === "b").facts.corrected === 1, "mastery: the older record of a correction still counts");
    // A topic with two items only: demonstrated when both are right, and it
    // stays so for days, as a topic with more items does (it used to drop
    // to "developing" minutes after the second answer).
    {
        const minutes = (id, topic, lv, r, m) => ({ q: id, topic, lv, r, t: now - m * 60000 });
        ok(state([minutes("b1", "b", 1, 1, 10), minutes("b2", "b", 2, 1, 5)]).b === "demonstrated", "mastery: two items right some minutes ago, demonstrated");
        ok(state([q("b1", "b", 1, 1, 3), q("b2", "b", 2, 1, 1)]).b === "demonstrated", "mastery: two items right on different days this week, demonstrated");
        const weekApart = row([q("b1", "b", 1, 1, 8), q("b2", "b", 2, 1, 0)], "b");
        ok(weekApart.state === "demonstrated" && weekApart.facts.keptDays === 8, "mastery: two items right a week apart, demonstrated and kept");
        ok(state([q("b1", "b", 1, 1, 30), q("b2", "b", 2, 1, 30)]).b === "developing", "mastery: two items right a month ago, developing again");
        ok(state([q("b2", "b", 2, 1, 0)]).b === "developing" && state([q("b1", "b", 1, 1, 0)]).b === "developing", "mastery: one of the two items is not enough");
        ok(state([q("a1", "a", 1, 1, 0), q("a2", "a", 2, 1, 0)]).a === "developing", "mastery: the lower bar is only for topics with few items");
    }
    // counterexamples the student constructed (construct.js): a harder item
    // of the topic, counted once, when a construction is first accepted
    {
        const withTasks = Object.assign({}, content, { topics: [...content.topics, { key: "d", section: "s2" }], construct: [{ id: "cxc", topic: "c" }, { id: "cxd", topic: "d" }] });
        const mapC = (log, extra = {}) => masteryMap(Object.assign({ log, answered: {}, quiz: {}, practice: {} }, extra), withTasks, { now });
        const rowC = (log, key, extra) => mapC(log, extra).rows.find((r) => r.topic.key === key);
        ok(map([]).rows.every((r) => r.topic.key !== "d") && rowC([], "d").state === "new", "mastery: a topic whose only item is a counterexample is on the map");
        ok(rowC([q("c1", "c", 1, 1, 0)], "c").state === "developing" && rowC([q("c1", "c", 1, 1, 0)], "c").notes.some((n) => /a construction on this topic/.test(n)), "mastery: one question right, the construction is the harder item still to do");
        ok(row([q("c1", "c", 1, 1, 0)], "c").notes.some((n) => /only one question/.test(n)), "mastery: without the task, the topic has one question only");
        ok(rowC([q("c1", "c", 1, 1, 0), q("cxc", "c", 2, 1, 0)], "c").state === "demonstrated", "mastery: the question and the counterexample together show mastery");
        ok(rowC([q("cxc", "c", 2, 1, 0)], "c").state === "developing" && rowC([q("cxc", "c", 2, 1, 0)], "c").facts.harderRight === 1, "mastery: a counterexample alone is one harder item, not yet mastery");
        ok(rowC([q("cxc", "c", 2, 1, 2), q("cxc", "c", 2, 1, 0)], "c").facts.n === 1, "mastery: a second counterexample to the same claim is not a new item");
        ok(rowC([q("c1", "c", 1, 1, 0)], "c", { construct: { cxc: { tries: 3, done: now - DAY, last: now } } }).state === "demonstrated", "mastery: a counterexample recorded before the log's oldest entry still counts");
        ok(rowC([q("c1", "c", 1, 1, 0)], "c", { construct: { cxc: { tries: 3, done: 0, last: now } } }).state === "developing", "mastery: constructions that failed a condition are not counted, for or against");
        ok(rowC([q("c1", "c", 1, 1, 0), q("cxc", "c", 2, 1, 0)], "c", { construct: { cxc: { tries: 1, done: now, last: now } } }).facts.n === 2, "mastery: a counterexample in the log and in the record counts once");
        ok(/1 right at the first attempt; a construction accepted\. /.test(evidenceText(rowC([q("c1", "c", 1, 1, 0), q("cxc", "c", 2, 1, 0)], "c"), now)), "mastery: the evidence names a counterexample as constructed, not as right at the first attempt");
        ok(/1 different question or problem: a construction accepted\. .*Assistance unknown for one of these/.test(evidenceText(rowC([q("cxc", "c", 2, 1, 0)], "c"), now)), "mastery: the evidence of an older construction says that help was not recorded");
        ok(/2 right at the first attempt \(1 on a harder question\)/.test(evidenceText(row([q("b1", "b", 1, 1, 0), q("b2", "b", 2, 1, 0)], "b"), now)), "mastery: the evidence of questions is worded as before");
    }
    const m = map([q("b1", "b", 1, 0, 0), q("a1", "a", 1, 1, 0)]);
    ok(m.next.kind === "review" && m.next.row.topic.key === "b" && m.counts.review === 1 && m.counts.new === 1, "mastery: a topic to review comes first");
    const m2 = masteryMap({ log: [], answered: {}, quiz: {}, practice: {} }, content, { now, section: "s2" });
    ok(m2.next.kind === "start" && m2.next.row.topic.key === "c", "mastery: start in the section being read");
    // a single question is never enough, even when a topic has no other
    const single = masteryMap({ log: [q("c1", "c", 1, 1, 0)], answered: {}, quiz: {}, practice: {} }, content, { now }).rows.find((r) => r.topic.key === "c");
    ok(single.state === "developing" && single.notes.some((n) => /only one question/.test(n)), "mastery: a topic with a single question cannot be demonstrated by it, and says why");
    const empty = masteryMap({ log: [], answered: {}, quiz: {}, practice: {} }, { topics: [...content.topics, { key: "z", section: "s9" }], quiz: content.quiz, explore: [] }, { now });
    ok(!empty.rows.some((r) => r.topic.key === "z") && empty.unanswerable === 1, "mastery: a topic with nothing to answer is left out of the map, and counted");
    // the whole book: the chapter being read comes first
    const book = {
        topics: [{ key: "p", section: "s1", chapter: 1 }, { key: "r", section: "s1", chapter: 1 }, { key: "x", section: "s7", chapter: 7 }, { key: "y", section: "s8", chapter: 7 }],
        quiz: [{ id: "p1", topic: "p", level: 1 }, { id: "r1", topic: "r", level: 1 }, { id: "x1", topic: "x", level: 1 }, { id: "y1", topic: "y", level: 1 }, { id: "y2", topic: "y", level: 2 }], explore: [],
    };
    const mm = (log, opts) => masteryMap({ log, answered: {}, quiz: {}, practice: {} }, book, Object.assign({ now }, opts)).next;
    const n1 = mm([q("p1", "p", 1, 0, 0), q("x1", "x", 1, 0, 1)], { chapter: 7, section: "s7" });
    ok(n1.kind === "review" && n1.row.topic.key === "x", "mastery: a topic to review in the chapter being read comes first");
    const n2 = mm([q("p1", "p", 1, 0, 0)], { chapter: 7, section: "s8" });
    ok(n2.kind === "review" && n2.row.topic.key === "p", "mastery: then one in another chapter");
    const n3 = mm([q("r1", "r", 1, 1, 0)], { chapter: 7, section: "s8" });
    ok(n3.kind === "start" && n3.row.topic.key === "y", "mastery: then the section being read, before strengthening elsewhere");
    const n4 = mm([q("r1", "r", 1, 1, 0), q("y1", "y", 1, 1, 0)], { chapter: 7, section: "s8" });
    ok(n4.kind === "strengthen" && n4.row.topic.key === "y", "mastery: then a topic of this chapter to strengthen");
    const strong = [q("y1", "y", 1, 1, 0), q("y2", "y", 2, 1, 0)];
    const n5 = mm([q("r1", "r", 1, 1, 0), ...strong], { chapter: 7, section: "s8" });
    ok(n5.kind === "start" && n5.row.topic.key === "x", "mastery: then a topic of this chapter not started, before other chapters");
}

// Help and independent evidence are kept apart (December 13, 2026).  A
// right answer given with a hint, and a construction accepted after a hint
// or after feedback, is recorded as helped: progress, never a penalty, and
// not counted toward "demonstrated".
{
    const DAY = 864e5, now = Date.UTC(2027, 0, 20);
    const content = {
        topics: [{ key: "c", section: "s2" }, { key: "d", section: "s2" }, { key: "e", section: "s3", practice: ["rref"] }],
        quiz: [{ id: "c1", topic: "c", level: 1 }, { id: "c2", topic: "c", level: 2, hint: "Think of a rotation." }, { id: "c3", topic: "c", level: 2, hint: "Another." },
               { id: "d1", topic: "d", level: 1 }, { id: "e1", topic: "e", level: 1 }, { id: "e2", topic: "e", level: 2, hint: "A hint." }],
        explore: [], construct: [{ id: "cxd", topic: "d" }, { id: "exd", topic: "d" }],
    };
    const at = (entry, daysAgo = 0) => Object.assign({ t: now - daysAgo * DAY }, entry);
    const Q1 = (id, r, h, lv = 1) => at({ q: id, topic: id[0] === "c" && id[1] !== "x" ? "c" : id[0] === "e" && id[1] !== "x" ? "e" : "d", lv, r, h });
    const built = (id, h, n) => at({ q: id, topic: "d", lv: 2, r: 1, h, n });
    const history = (log, extra = {}) => Object.assign({ log, answered: {}, quiz: {}, practice: {} }, extra);
    const rowOf = (key, log, extra) => masteryMap(history(log, extra), content, { now }).rows.find((r) => r.topic.key === key);

    // concept questions
    const alone = rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 0, 2), Q1("c3", 1, 0, 2)]);
    ok(alone.state === "demonstrated" && alone.facts.right === 3 && alone.facts.helped === 0, "help: three right first attempts without a hint are independent evidence");
    const hinted = rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 1, 2), Q1("c3", 1, 1, 2)]);
    ok(hinted.state === "developing" && hinted.facts.right === 1 && hinted.facts.helped === 2 && hinted.facts.hinted === 2, "help: right answers given with a hint are not independent evidence");
    ok(hinted.net > rowOf("c", [Q1("c1", 1, 0)]).net && hinted.net < alone.net, "help: they count as progress (never less than not answering), and less than answers given alone");
    ok(/1 right at the first attempt; 2 right with a hint/.test(evidenceText(hinted, now)) && /never against you/.test(evidenceText(hinted, now)), "help: the evidence names them apart");
    ok(hinted.notes.some((n) => /no other question yet on which to show it without help/.test(n)) && hinted.facts.exhausted === true, "help: when no other question is left, the topic says so instead of asking for more");
    const oneHint = rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 1, 2)]);
    ok(oneHint.state === "developing" && oneHint.facts.exhausted === false && oneHint.notes.some((n) => /done with help: next, a different harder question/.test(n)), "help: after a hinted answer, a different harder question is asked for");
    const twoAlone = rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 1, 2), Q1("c3", 1, 0, 2)]);
    ok(twoAlone.state === "demonstrated" && twoAlone.facts.right === 2 && twoAlone.facts.helped === 1 && twoAlone.facts.need === 2, "help: the item done with a hint is set aside, and the two others, answered alone (one harder), show mastery");
    ok(rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 1, 2), Q1("c3", 0, 0, 2)]).state !== "demonstrated", "help: but not when the other harder question was missed");
    ok(rowOf("c", [Q1("c2", 1, 1, 2), Q1("c3", 1, 0, 2)]).state === "developing" && rowOf("c", [Q1("c2", 1, 1, 2), Q1("c3", 1, 0, 2)]).facts.need === 2, "help: one item alone is never enough, whatever was done with help");
    ok(rowOf("c", [Q1("c1", 1, 0), Q1("c2", 0, 1, 2)]).facts.missed === 1 && rowOf("c", [Q1("c1", 1, 0), Q1("c2", 0, 1, 2)]).facts.helped === 0, "help: a missed answer is a miss, with or without a hint");
    // hint after the first answer: the first answer was recorded without one
    ok(rowOf("c", [Q1("c1", 1, 0), Q1("c2", 1, 0, 2), Q1("c3", 1, 0, 2), Q1("c2", 1, 1, 2)]).state === "demonstrated", "help: a hint opened later, on a question already answered alone, changes nothing");
    // missed, then right after the feedback; and a revealed answer
    const corrected = rowOf("c", [Q1("c1", 0, 0), at({ q: "c1", topic: "c", c: 1 })]);
    ok(corrected.facts.missed === 1 && corrected.facts.corrected === 1 && corrected.facts.right === 0 && corrected.state !== "demonstrated", "help: right after feedback is recorded as corrected, not as independent evidence");
    const shown = rowOf("c", [Q1("c1", 0, 0), at({ q: "c1", topic: "c", rv: 1 }), at({ q: "c1", topic: "c", c: 1 })]);
    ok(shown.facts.corrected === 0 && shown.facts.right === 0 && shown.state === "review", "help: right after the answer was revealed is no evidence at all");
    // older records: no h
    const legacy = rowOf("c", [at({ q: "c1", topic: "c", lv: 1, r: 1 }), at({ q: "c2", topic: "c", lv: 2, r: 1 }), at({ q: "c3", topic: "c", lv: 2, r: 1 })]);
    ok(legacy.state === "demonstrated" && legacy.facts.unknown === 2 && /Assistance unknown for 2 of these/.test(evidenceText(legacy, now)), "help: an older history is read as before, and says assistance unknown where a hint existed");
    ok(rowOf("d", [at({ q: "d1", topic: "d", lv: 1, r: 1 })]).facts.unknown === 0, "help: a question without a hint was answered without one, whenever it was recorded");
    // beyond the log: what the history keeps
    ok(rowOf("c", [], { answered: { c2: 1 }, assist: { c2: 1 } }).facts.helped === 1 && rowOf("c", [], { answered: { c2: 1 }, assist: { c2: 0 } }).facts.right === 1 && rowOf("c", [], { answered: { c2: 1 } }).facts.unknown === 1,
        "help: answers older than the log keep whether a hint was used");

    // constructions
    const first = rowOf("d", [Q1("d1", 1, 0), built("cxd", 0, 1)]);
    ok(first.facts.right === 2 && first.facts.harderRight === 1 && first.facts.constructed === 1 && /a construction accepted at the first try, without a hint/.test(evidenceText(first, now)), "help: a construction accepted at the first try without a hint is independent evidence");
    for (const [h, n, how, words] of [[1, 1, "hint", /completed with a hint/], [0, 3, "feedback", /completed after feedback on earlier tries/], [1, 4, "hint+feedback", /completed with a hint and after feedback/]]) {
        const r = rowOf("d", [Q1("d1", 1, 0), built("cxd", h, n)]);
        ok(r.facts.right === 1 && r.facts.harderRight === 0 && r.facts.constructedHelped[0] === how && words.test(evidenceText(r, now)) && r.state === "developing", `help: a construction accepted with ${how} is a completion, not independent evidence`);
        ok(r.net > rowOf("d", [Q1("d1", 1, 0)]).net, `help: and it is never a penalty (${how})`);
        ok(r.notes.some((x) => /different harder question or construction on it, on your own/.test(x)), `help: the other construction is the next step (${how})`);
    }
    ok(rowOf("d", [Q1("d1", 1, 0), built("cxd", 1, 2), built("exd", 0, 1)]).state === "demonstrated" && rowOf("d", [Q1("d1", 1, 0), built("cxd", 1, 2), built("exd", 0, 1)]).facts.harderRight === 1, "help: a fresh construction done alone is the independent harder item");
    ok(rowOf("d", [Q1("d1", 1, 0), built("cxd", 1, 2), built("exd", 1, 1)]).state === "developing" && rowOf("d", [Q1("d1", 1, 0), built("cxd", 1, 2), built("exd", 1, 1)]).facts.exhausted === true, "help: both constructions done with help: progress, and nothing left to show it alone");
    ok(rowOf("d", [Q1("d1", 1, 0), built("cxd", 0, 1), built("exd", 0, 1)]).state === "demonstrated", "help: three different items alone show mastery");
    ok(rowOf("d", [Q1("d1", 1, 0), built("cxd", 1, 1), built("cxd", 0, 1)]).facts.n === 2, "help: completing the same construction again adds nothing");
    // older construction records
    ok(rowOf("d", [at({ q: "cxd", topic: "d", lv: 2, r: 1 })], { construct: { cxd: { tries: 3, done: now, after: 3, last: now } } }).facts.constructedHelped[0] === "feedback", "help: an older construction accepted at its third try is known to have followed feedback");
    ok(rowOf("d", [at({ q: "cxd", topic: "d", lv: 2, r: 1 })], { construct: { cxd: { tries: 1, done: now, after: 1, last: now } } }).facts.constructedUnknown === 1, "help: an older construction accepted at its first try: hint use unknown");
    ok(rowOf("d", [], { construct: { cxd: { tries: 2, done: now, after: 2, h: 1, last: now } } }).facts.constructedHelped[0] === "hint+feedback", "help: a construction older than the log keeps how it was reached");
    // a topic with practice problems never runs out of fresh items
    ok(rowOf("e", [Q1("e2", 1, 1, 2)]).facts.exhausted === true && rowOf("e", [Q1("e2", 1, 1, 2)]).facts.fresh === Infinity, "help: practice problems cannot replace a harder item done with help (none other is left)");
    // the next step does not send the student back to a topic with nothing left
    const next = masteryMap(history([Q1("c1", 1, 0), Q1("c2", 1, 1, 2), Q1("c3", 1, 1, 2)]), content, { now }).next;
    ok(next && next.row.topic.key !== "c", "help: the suggested next step skips a topic with nothing left to answer alone");
    // reload: the history read back from its saved form gives the same map
    const saved = history([Q1("c1", 1, 0), Q1("c2", 1, 1, 2), built("cxd", 1, 2)], { assist: { c1: 0, c2: 1 }, construct: { cxd: { tries: 2, done: now, after: 2, h: 1, hint: now, last: now } } });
    const again = JSON.parse(JSON.stringify(saved));
    const states = (h) => masteryMap(h, content, { now }).rows.map((r) => `${r.topic.key}:${r.state}:${r.facts.right}:${r.facts.helped}`).join(" ");
    ok(states(saved) === states(again) && /c:developing:1:1 d:developing:0:1/.test(states(again)), "help: a history saved and read back gives the same map");
}

// the study history keeps the first attempt, the current standing and reveals apart
{
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const { study } = await import("./site/study.js");
    const qq = { id: "x1", topic: "x", level: 1 };
    study.recordQuiz(qq, false);
    study.recordCorrection(qq);
    let st = study.load();
    ok(st.answered.x1 === 0 && st.current.x1 === 1 && !st.revealed.x1, "history: a corrected answer keeps its first attempt and updates the current standing");
    study.recordQuiz({ id: "x2", topic: "x", level: 1 }, false);
    study.recordReveal({ id: "x2", topic: "x" });
    st = study.load();
    ok(st.answered.x2 === 0 && st.current.x2 === 0 && st.revealed.x2 === true, "history: a revealed answer is recorded as revealed");
    study.recordQuiz(qq, true);
    ok(study.load().answered.x1 === 0, "history: asking again does not overwrite the very first attempt");
    study.clear();

    // hints and help (December 13, 2026)
    const hq = { id: "h1", topic: "x", level: 2 };
    study.recordQuiz(hq, true, { hint: true });
    st = study.load();
    ok(st.assist.h1 === 1 && st.answered.h1 === 1 && st.quiz.x.right === 1 && st.quiz.x.hinted === 1 && st.log[st.log.length - 1].h === 1, "history: a right answer with a hint keeps the first-attempt count and records the hint");
    study.recordQuiz(hq, true);
    ok(study.load().assist.h1 === 1, "history: answering it again without the hint does not erase that the first answer had one");
    study.recordQuiz({ id: "h2", topic: "x", level: 1 }, true);
    study.recordQuiz({ id: "h3", topic: "x", level: 1 }, false, { hint: true });
    st = study.load();
    ok(st.assist.h2 === 0 && st.log.find((e) => e.q === "h2").h === 0 && st.assist.h3 === 1 && st.quiz.x.hinted === 1, "history: no hint is recorded as no hint; a missed answer after a hint is a miss");
    const task = { id: "cxt", topic: "x" };
    let rec = study.recordConstruct(task, false);
    ok(rec.first === false && rec.done === false && study.load().construct.cxt.tries === 1 && !study.load().log.some((e) => e.q === "cxt"), "history: a construction that fails a condition is a try, and logs nothing");
    study.recordConstructHint(task);
    rec = study.recordConstruct(task, true);
    st = study.load();
    ok(rec.first === true && rec.hint === true && rec.tries === 2 && st.construct.cxt.h === 1 && st.construct.cxt.after === 2, "history: the first accepted construction records the hint and the tries");
    ok(st.log.filter((e) => e.q === "cxt").length === 1 && st.log.find((e) => e.q === "cxt").h === 1 && st.log.find((e) => e.q === "cxt").n === 2, "history: and is logged once, with both");
    const before = JSON.stringify(study.load().log);
    rec = study.recordConstruct(task, true);
    ok(rec.first === false && rec.hint === true && rec.tries === 2 && JSON.stringify(study.load().log) === before && study.load().construct.cxt.tries === 3, "history: completing the same construction again adds no evidence");
    const lone = { id: "cxu", topic: "x" };
    rec = study.recordConstruct(lone, true);
    ok(rec.first && !rec.hint && rec.tries === 1 && study.load().construct.cxu.h === 0, "history: a construction accepted at the first try without a hint");
    study.recordConstructHint(lone);
    ok(study.load().construct.cxu.h === 0 && study.load().construct.cxu.hint > 0, "history: a hint opened after the acceptance does not change how it was reached");
    study.recordConstructHint({ id: "cxv", topic: "x" });
    ok(study.load().construct.cxv.tries === 0 && study.load().construct.cxv.done === 0, "history: opening a hint is not a try");
    // an older history, without the new fields, still loads
    study.save({ bookmarks: [], quiz: { x: { right: 1, wrong: 0 } }, answered: { x1: 1 }, current: { x1: 1 }, revealed: {}, hints: {}, practice: {}, explore: {}, construct: { cxt: { tries: 2, done: 5, after: 2, last: 5 } }, log: [{ q: "x1", topic: "x", lv: 1, r: 1, t: 5 }] });
    st = study.load();
    ok(st.assist && Object.keys(st.assist).length === 0 && st.construct.cxt.after === 2 && st.log.length === 1, "history: an older history loads, with no help recorded");
    study.recordQuiz({ id: "x9", topic: "x", level: 1 }, true);
    ok(study.load().assist.x9 === 0 && study.load().answered.x1 === 1, "history: and goes on from there");
    study.clear();
}

// Review of 296e4cf, issue 1 (December 13, 2026): the first attempt at a
// question is kept for good.  The log holds the latest 600 answers; once the
// first attempt had left it, the same question answered again was read as
// answered for the first time, so a hinted answer (or a miss) became a right
// answer given alone, and a topic went from Developing to Demonstrated.
{
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const { study } = await import("./site/study.js");
    const content = {
        topics: [{ key: "c", section: "s" }, { key: "m", section: "s" }, { key: "v", section: "s" }, { key: "a", section: "s" }, { key: "z", section: "s" }],
        quiz: [{ id: "c1", topic: "c", level: 1 }, { id: "c2", topic: "c", level: 1 }, { id: "c3", topic: "c", level: 2, hint: "a hint" },
               { id: "m1", topic: "m", level: 1 }, { id: "m2", topic: "m", level: 1 }, { id: "m3", topic: "m", level: 2 },
               { id: "v1", topic: "v", level: 1 }, { id: "v2", topic: "v", level: 1 }, { id: "v3", topic: "v", level: 2 },
               { id: "a1", topic: "a", level: 1 }, { id: "a2", topic: "a", level: 1 }, { id: "a3", topic: "a", level: 2, hint: "a hint" },
               ...Array.from({ length: 700 }, (_, i) => ({ id: `z${i}`, topic: "z", level: 1 }))],
        explore: [], construct: [],
    };
    const Qz = Object.fromEntries(content.quiz.map((q) => [q.id, q]));
    const picture = () => {
        const rows = masteryMap(study.load(), content).rows;
        return ["c", "m", "v", "a"].map((k) => { const r = rows.find((x) => x.topic.key === k); return `${k}:${r.state}:alone ${r.facts.right}:helped ${r.facts.helped}:missed ${r.facts.missed}:corrected ${r.facts.corrected}:harder ${r.facts.harderRight}`; }).join(" | ");
    };
    study.clear();
    // c: the hard question right with its hint, two easier ones alone (the steps of the report)
    study.recordQuiz(Qz.c3, true, { hint: true }); study.recordQuiz(Qz.c1, true); study.recordQuiz(Qz.c2, true);
    // m: the hard question missed, then put right; v: missed, then revealed; a: all three alone
    study.recordQuiz(Qz.m3, false); study.recordCorrection(Qz.m3); study.recordQuiz(Qz.m1, true); study.recordQuiz(Qz.m2, true);
    study.recordQuiz(Qz.v3, false); study.recordReveal(Qz.v3); study.recordQuiz(Qz.v1, true); study.recordQuiz(Qz.v2, true);
    study.recordQuiz(Qz.a1, true); study.recordQuiz(Qz.a2, true); study.recordQuiz(Qz.a3, true);
    const before = picture(), kept = JSON.stringify(study.load().first);
    ok(/c:developing:alone 2:helped 1/.test(before) && /m:\w+:alone 2:helped 0:missed 1:corrected 1/.test(before) && /v:\w+:alone 2:helped 0:missed 1:corrected 0/.test(before) && /a:demonstrated:alone 3/.test(before), `first attempts: the four topics before the log rolls over (${before})`);
    ok(!/c:demonstrated|m:demonstrated|v:demonstrated/.test(before), "first attempts: a hinted, a corrected and a revealed hard question are not independent mastery");
    const f0 = study.load().first;
    ok(f0.c3.r === 1 && f0.c3.h === 1 && f0.c3.t > 0 && f0.c1.h === 0 && f0.m3.r === 0 && f0.m3.c > 0 && !f0.m3.rv && f0.v3.r === 0 && f0.v3.rv > 0 && !f0.v3.c, "first attempts: the permanent record keeps time, correctness, hint, correction and reveal");
    // 600 more answers: the first attempts leave the log
    for (let i = 0; i < 600; i++) study.recordQuiz(Qz[`z${i}`], true);
    let st = study.load();
    ok(st.log.length === 600 && !st.log.some((e) => ["c1", "c2", "c3", "m3", "v3", "a3"].includes(e.q)), "first attempts: after 600 more answers the originals are out of the log");
    ok(picture() === before, `first attempts: the map is the same after the log rolls over (${picture()})`);
    // the questions again, right and without a hint: repeats, not first attempts
    for (const id of ["c3", "m3", "v3", "a3", "c1"]) study.recordQuiz(Qz[id], true);
    ok(picture() === before, `first attempts: and the same after the questions are answered again (${picture()})`);
    st = study.load();
    const now = Object.fromEntries(Object.entries(st.first).filter(([id]) => !id.startsWith("z")));
    ok(JSON.stringify(now) === JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(kept)).filter(([id]) => !id.startsWith("z")))), "first attempts: answering again does not change the permanent record");
    ok(st.answered.c3 === 1 && st.assist.c3 === 1 && st.answered.m3 === 0 && st.log[st.log.length - 1].f === 0 && st.log.find((e) => e.q === "z599").f === 1, "first attempts: the log marks first attempts and repeats");
    // again and again, and with more rolling
    for (let i = 600; i < 700; i++) study.recordQuiz(Qz[`z${i}`], true);
    for (const id of ["c3", "c3", "m3", "v3"]) study.recordQuiz(Qz[id], true);
    ok(picture() === before, "first attempts: nor after more of both");
    // the history saved and read back
    const saved = store.get("m53-companion-study");
    store.clear(); store.set("m53-companion-study", saved);
    ok(picture() === before && JSON.parse(saved).first.c3.h === 1, "first attempts: the record is in what is saved");
    study.clear();

    // Histories saved before this record existed (no `first`).
    const at = (entry, t) => Object.assign({ t }, entry);
    const T = Date.now() - 60000;     // a minute ago (the map weighs recent answers more)
    const old = (extra) => Object.assign({ quiz: { c: { right: 3, wrong: 0, last: T } }, practice: {}, log: [] }, extra);
    const rowOf = (h) => masteryMap(h, content).rows.find((r) => r.topic.key === "c");
    // (a) the hinted first attempt is gone from the log; a repeat without the hint is there
    const a = rowOf(old({ answered: { c1: 1, c2: 1, c3: 1 }, assist: { c1: 0, c2: 0, c3: 1 }, log: [at({ q: "c3", topic: "c", lv: 2, r: 1, h: 0 }, T + 9000)] }));
    ok(a.state === "developing" && a.facts.helped === 1 && a.facts.right === 2, "older history: a repeat in the log is not taken for the hinted first attempt");
    // (b) the first attempt was a miss; the repeat in the log is right
    const b = rowOf(old({ answered: { c1: 1, c2: 1, c3: 0 }, log: [at({ q: "c3", topic: "c", lv: 2, r: 1 }, T + 9000)] }));
    ok(b.facts.missed === 1 && b.facts.right === 2 && b.state !== "demonstrated", "older history: nor for a missed first attempt");
    // (c) before hints were recorded: the first attempt was right, the hint unknown
    const c = rowOf(old({ answered: { c1: 1, c2: 1, c3: 1 }, log: [at({ q: "c3", topic: "c", lv: 2, r: 1 }, T + 9000)] }));
    ok(c.facts.unknown === 1 && c.facts.right === 3 && c.state === "demonstrated", "older history: where it cannot say, assistance unknown, counted as before");
    // (d) the first attempt is still in the log: its time is kept
    const d = firstAttempts(old({ answered: { c3: 1 }, assist: { c3: 1 }, log: [at({ q: "c3", topic: "c", lv: 2, r: 1, h: 1 }, 4000), at({ q: "c3", topic: "c", lv: 2, r: 1, h: 0 }, 9000)] }));
    ok(d.c3.t === 4000 && d.c3.r === 1 && d.c3.h === 1, "older history: the first attempt still in the log gives its time");
    ok(firstAttempts(old({ answered: { c3: 0 }, log: [at({ q: "c3", topic: "c", lv: 2, r: 1 }, 9000)] })).c3.t === 0, "older history: a first attempt no longer in the log has no time (it is dated by its topic)");
    // (e) revealed and corrected, kept outside the log
    const e = firstAttempts(old({ answered: { c1: 0, c2: 0, c3: 2 }, current: { c1: 1, c2: 0 }, revealed: { c2: true } }));
    ok(e.c1.r === 0 && e.c1.c && !e.c1.rv && e.c2.rv && !e.c2.c && e.c3.r === 0 && e.c3.c, "older history: corrections and reveals are read from what the history keeps");
    // (f) loading completes the record, the next answer saves it, and a repeat does not change it
    store.clear();
    store.set("m53-companion-study", JSON.stringify(old({ bookmarks: [], answered: { c1: 1, c2: 1, c3: 1 }, assist: { c3: 1 }, current: { c1: 1, c2: 1, c3: 1 }, revealed: {}, hints: {}, explore: {}, construct: {} })));
    st = study.load();
    ok(st.first.c3.r === 1 && st.first.c3.h === 1 && st.first.c1.r === 1 && st.first.c1.h === undefined && Object.keys(st.hinted).length === 0, "older history: loading it gives every answered question its record");
    study.recordQuiz(Qz.c3, true);
    st = study.load();
    ok(JSON.parse(store.get("m53-companion-study")).first.c3.h === 1 && st.first.c3.h === 1 && st.assist.c3 === 1 && st.log[st.log.length - 1].f === 0, "older history: a repeat after loading is a repeat, and the record is saved");
    ok(rowOf(st).state === "developing" && rowOf(st).facts.helped === 1, "older history: and the hinted answer stays a hinted answer");
    study.clear();
}

// Review of 296e4cf, issue 2: a hint opened is written at once, by the
// question's id, so it is not lost by leaving the question.
{
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const { study } = await import("./site/study.js");
    study.clear();
    const hq = { id: "hq1", topic: "x", level: 2 };
    ok(study.hintOpened("hq1") === 0, "quiz hint: not opened yet");
    study.recordQuizHint(hq);
    const when = study.hintOpened("hq1");
    ok(when > 0 && !("hq1" in study.load().answered), "quiz hint: opening a hint is recorded at once, and is not an answer");
    // (leaving the question: nothing is kept but the history)  The answer, later, without the page saying anything about a hint:
    study.recordQuiz(hq, true);
    let st = study.load();
    ok(st.assist.hq1 === 1 && st.first.hq1.h === 1 && st.first.hq1.r === 1 && st.quiz.x.right === 1 && st.quiz.x.hinted === 1 && st.log[st.log.length - 1].h === 1, "quiz hint: the answer given after leaving and coming back is an answer with a hint");
    study.recordQuizHint(hq);
    ok(study.hintOpened("hq1") === when, "quiz hint: opening it again keeps the first time");
    // read back from what was saved (a reload, a new session)
    const saved = store.get("m53-companion-study");
    store.clear(); store.set("m53-companion-study", saved);
    ok(study.hintOpened("hq1") === when && study.load().first.hq1.h === 1, "quiz hint: it survives a reload");
    // a hint opened after the first answer does not change that answer
    study.recordQuiz({ id: "hq2", topic: "x", level: 1 }, true);
    study.recordQuizHint({ id: "hq2" });
    study.recordQuiz({ id: "hq2", topic: "x", level: 1 }, true);
    st = study.load();
    ok(st.first.hq2.h === 0 && st.assist.hq2 === 0 && study.hintOpened("hq2") > 0, "quiz hint: a hint opened after the first answer leaves that answer as it was");
    // a missed answer after a hint is a miss; a hint is never a penalty in the counts
    study.recordQuizHint({ id: "hq3" });
    study.recordQuiz({ id: "hq3", topic: "x", level: 1 }, false);
    st = study.load();
    // (the topic counts each asking: hq1 right with its hint, hq2 right alone and then right again after its hint was opened, hq3 missed)
    ok(st.first.hq3.r === 0 && st.first.hq3.h === 1 && st.quiz.x.wrong === 1 && st.quiz.x.right === 3 && st.quiz.x.hinted === 2, "quiz hint: a missed answer after a hint is a miss");
    // an older history has no such record, and loads
    store.clear(); store.set("m53-companion-study", JSON.stringify({ answered: { o1: 1 }, quiz: {}, log: [] }));
    ok(study.hintOpened("o1") === 0 && study.load().first.o1.r === 1, "quiz hint: an older history loads without it");
    study.clear();
    ok(study.hintOpened("hq1") === 0, "quiz hint: clearing the history clears it");
}

// Review of 296e4cf, issue 3: a square root is simplified only when that is
// exact.  The test was made on floating-point numbers, which cannot tell
// 10000000000000001 from 10000000000000000: the length was given as 100000000.
{
    const Qn = (text) => E.Q.parse(text);
    ok([0n, 1n, 4n, 9n, 25n, 144n].map(wholeRoot).join(",") === "0,1,2,3,5,12" && [2n, 3n, 5n, 8n, 24n, 26n].every((n) => wholeRoot(n) === null) && wholeRoot(-4n) === null, "roots: small whole numbers");
    ok(wholeRoot(10n ** 16n) === 10n ** 8n && wholeRoot(10n ** 16n + 1n) === null && wholeRoot(10n ** 16n - 1n) === null, "roots: 10^16 is a square, its neighbours are not");
    const huge = 10n ** 20n + 1n;
    ok(wholeRoot(huge * huge) === huge && wholeRoot(huge * huge + 1n) === null && wholeRoot(huge * huge - 1n) === null && wholeRoot((2n ** 53n + 1n) ** 2n) === 2n ** 53n + 1n, "roots: large perfect squares and large numbers that are not");
    let seed = 99n, wrong = 0;
    for (let i = 0; i < 400; i++) {
        seed = (seed * 6364136223846793005n + 1442695040888963407n) % (2n ** 64n);
        const k = seed % (10n ** BigInt(4 + (i % 26))) + 2n;
        if (wholeRoot(k * k) !== k || wholeRoot(k * k + 1n) !== null || wholeRoot(k * k - 1n) !== null) wrong++;
    }
    ok(wrong === 0, `roots: 400 numbers of up to 30 digits: k² has the root k, and k² + 1 and k² − 1 have none (${wrong} wrong)`);
    const cases = [["25", "5"], ["13", "\\sqrt{13}"], ["1", "1"], ["0", "0"], ["2", "\\sqrt{2}"], ["10000000000000000", "100000000"], ["10000000000000001", "\\sqrt{10000000000000001}"],
        ["9/4", "\\frac{3}{2}"], ["5/4", "\\frac{\\sqrt{5}}{2}"], ["9/2", "\\frac{3}{\\sqrt{2}}"], ["2/3", "\\sqrt{\\frac{2}{3}}"], ["18/8", "\\frac{3}{2}"], ["100000000000000000000/9", "\\frac{10000000000}{3}"]];
    for (const [square, want] of cases) ok(exactRoot(Qn(square)) === want, `roots: the root of ${square} is written ${exactRoot(Qn(square))} (wanted ${want})`);
    ok(untex("\\(\\frac{\\sqrt{5}}{2}\\)") === "√5/2" && untex("\\(\\sqrt{10000000000000001}\\)") === "√10000000000000001", "roots: and read in plain text");
    // the matrix of the report: det 1, and a first column of squared length 10^16 + 1
    const values = { a: "[100000000 99999999; 1 1]" };
    ok(checkConstruction("cx6-area-length", values).ok, "roots: the matrix of the report is a valid construction");
    const lengths = figureOf("cx6-area-length", values).words[1][1];
    ok(lengths.includes("= 10000000000000001\\), so \\(\\|T(\\vec{e}_1)\\| = \\sqrt{10000000000000001}\\)") && lengths.includes("= \\sqrt{9999999800000002}\\)") && !/= 100000000\\\)/.test(lengths), `roots: the picture's words give the exact length (${lengths.slice(0, 160)})`);
    ok(figureOf("cx6-area-length", { a: "[3 2; 4 3]" }).words[1][1].includes("\\| = 5\\)") && figureOf("cx6-area-length", { a: "[2 1; 1 1]" }).words[1][1].includes("= \\sqrt{5}\\)"), "roots: ordinary small matrices are as before");
    // a large column whose squared length is a perfect square: (3k)² + (4k)² = (5k)², det 1 made with another column
    const k = 10n ** 9n + 7n;
    ok(exactRoot(new E.Q((3n * k) ** 2n + (4n * k) ** 2n, 1n)) === String(5n * k), "roots: a large length that is a whole number is written as one");
}

// second review, issue 1: the matrix editor never changes a number
{
    const { cellText, cellProblem } = await import("./site/editor.js");
    const problem = (c) => cellProblem(c, (t) => E.Q.parse(t));
    ok(cellText("1 2") === "#" && cellText("1,5") === "#" && cellText("1;2") === "#" && cellText("1|2") === "#", "editor: a cell with a separator is not turned into another number");
    ok(/not one number/.test(problem("1 2")) && /1\.5/.test(problem("1,5")) && /not one number/.test(problem("1;2")), "editor: and it says why");
    ok(cellText(" 3 / 4 ") === "3/4" && cellText("−2") === "-2" && cellText("0.5") === "0.5" && cellText("") === "", "editor: harmless formatting is still tidied");
    ok(problem("3 / 4") === "" && /not a number/.test(problem("x")), "editor: fractions pass, words do not");
    try { E.parseMatrix("[1 #; 0 1]"); ok(false, "editor mark"); } catch (error) { ok(error instanceof E.InputError && /not one number/.test(error.message), "editor: the engine reports a marked entry as a format problem"); }
}

// second review, issue 3: malformed augmented matrices are format problems
for (const bad of ["[1 2 | 3; 4 5 6]", "[| 1 2; | 3 4]", "[1 2 |; 3 4 |]", "[|; |]", "[1 | 2 | 3]", "[1 2 | 3; 4 | 5 6]", "[ | ]"]) {
    try { E.parseMatrix(bad); ok(false, `parser accepts ${bad}`); } catch (error) { ok(error instanceof E.InputError, `parser: ${bad} is an input error`); }
}
ok(E.parseMatrix("[1 2 | 3; 4 5 | 6]").bar === 2 && E.parseMatrix("[1 | 2; 3 | 4]").bar === 1 && E.parseMatrix("[1 2; 3 4]").bar === -1, "parser: good augmented and plain matrices still read");
try { E.checkSolution("[1 2 | 3; 4 5 6]", "(1, 1)", ""); ok(false, "bad augmented in a check"); } catch (error) { ok(error instanceof E.InputError, "parser: a check given a malformed augmented matrix reports a format problem"); }

// second review, issue 4: row reduction keeps the bar
{
    const drop = E.checkSteps("[1 | 2; 3 | 4] -> [1 2; 3 4]");
    ok(drop.ok === false && /drops the bar/.test(drop.title), "steps: dropping the bar is not accepted");
    const move = E.checkSteps("[1 2 | 3; 4 5 | 6] -> [1 | 2 3; 4 | 5 6]");
    ok(move.ok === false && /moves the bar/.test(move.title), "steps: moving the bar is not accepted");
    const add = E.checkSteps("[1 2; 3 4] -> [1 | 2; 3 | 4]");
    ok(add.ok === false && /adds a bar/.test(add.title), "steps: adding a bar is not accepted");
    ok(E.checkSteps("[1 2 | 3; 2 1 | 0] -> [1 2 | 3; 0 -3 | -6]").ok === true, "steps: keeping the bar still passes");
    ok(E.checkRref("[1 | 2; 3 | 4]", "[1 0; 0 1]").ok === false && E.checkRref("[1 | 2; 3 | 4]", "[1 | 0; 0 | 1]").ok === true, "rref: the reduced form keeps the bar");
}

// second review, issue 5: no answer, no "Correct"
{
    const none = E.checkOneToOneOnto("[1 0; 0 1]", null, null);
    ok(none.ok === "info" && !/Correct/.test(none.title) && !none.lines.join(" ").includes("pivot"), "one-to-one and onto: no answer gives no verdict and no giveaway");
    ok(E.checkOneToOneOnto("[1 0; 0 1]", true, null).ok === true && E.checkOneToOneOnto("[1 0; 0 1]", null, false).ok === false, "one-to-one and onto: one answer is checked");
    ok(E.checkMatrixOfT("T(x, y) = (x + y, y)", "").ok === "info", "matrix of T: shown on request, not called correct");
    ok(E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", null, "").ok === "info" && E.checkIndependence("(1, 0)\n(0, 1)", null, "").ok === "info", "span and independence: no answer, no verdict");
    ok(E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", null, "(2, 3)").ok === true && E.checkIndependence("(1, 2)\n(2, 4)", null, "(2, -1)").ok === true, "span and independence: weights alone are an answer");
    for (const [name, r] of [["product", E.checkMatMul("[1 2; 3 4]", "[1; 1]", "")], ["determinant", E.checkDeterminant("[1 2; 3 4]", "")], ["coordinates", E.checkCoordinates("(1, 1)\n(1, -1)", "(2, 0)", "")], ["projection", E.checkProjection("(1, 0)", "(1, 1)", "")], ["least squares", E.checkLeastSquares("[1; 1]", "(1, 2)", "")]]) {
        ok(r.ok === "info" && /nothing was checked/.test(r.title), `${name}: shown on request, not called correct`);
    }
}

// third review: never "Correct" for a wrong answer; sizes checked everywhere;
// a problem that cannot be checked is told apart from a format problem and
// from a mathematical mistake.  (independent-test.js checks the same things
// at random, against independent arithmetic.)
{
    const errKind = (f) => { try { f(); return "none"; } catch (error) { return error.name === "InputError" ? error.kind : `crash: ${error.message}`; } };
    const v = (...xs) => xs.map((x) => E.Q.of(x));
    const say = (r) => `${r.title} ${r.lines.join(" ")}`;

    // Issue 1: independence checks the weights whenever they are given.
    const i1 = E.checkIndependence("(1, 0)\n(0, 1)", null, "(1, 1)");
    ok(i1.ok === false && /do not give/.test(say(i1)), "third review 1: weights (1, 1) for an independent set are rejected (no Yes/No)");
    ok(E.checkIndependence("(1, 0)\n(0, 1)", true, "(1, 1)").ok === false, "1: Yes with weights is rejected");
    ok(E.checkIndependence("(1, 2)\n(2, 4)", true, "(2, -1)").ok === false, "1: Yes with a true relation is a contradiction");
    ok(E.checkIndependence("(1, 2)\n(2, 4)", null, "(0, 0)").ok === false && /all 0/.test(say(E.checkIndependence("(1, 2)\n(2, 4)", null, "(0, 0)"))), "1: all-zero weights are rejected");
    ok(E.checkIndependence("(1, 2)\n(2, 4)", false, "(2, -1, 0)").ok === false && E.checkIndependence("(1, 2)\n(2, 4)\n(0, 1)", false, "(2, -1)").ok === false, "1: one weight for each vector, no more, no fewer");
    ok(E.checkIndependence("(1, 2)\n(2, 4)", false, "(1, 1)").ok === false, "1: No with wrong weights is rejected");
    ok(E.checkIndependence("(1, 2)\n(2, 4)", false, "(2, -1)").ok === true && E.checkIndependence("(1, 2)\n(2, 4)", false, "(-4, 2)").ok === true && E.checkIndependence("(1, 2)\n(2, 4)", null, "(2, -1)").ok === true, "1: a true relation (or a multiple) is right");
    ok(E.checkIndependence("(1, 0)\n(0, 1)", true, "").ok === true && E.checkIndependence("(1, 0)\n(0, 1)", false, "").ok === false, "1: the claim alone is still checked");
    ok(errKind(() => E.checkIndependence("(1, 2)\n(2, 4, 1)", false, "")) === "problem" && errKind(() => E.checkIndependence("(1, 2)\n(2, 4)", false, "(2, x)")) === "format", "1: vectors of different sizes are a problem error, unreadable weights a format error");

    // Issue 2: span checks the weights whenever they are given.
    const i2 = E.checkSpan("(1, 0)", "(0, 1)", null, "(2)");
    ok(i2.ok === false && /do not give/.test(say(i2)), "third review 2: weight 2 for b outside the span is rejected (no Yes/No)");
    ok(E.checkSpan("(1, 0)", "(0, 1)", false, "(2)").ok === false && /contradict/.test(say(E.checkSpan("(1, 0)", "(0, 1)", false, "(2)"))), "2: No with weights is a contradiction");
    ok(E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", true, "(2, 3, 0)").ok === false && E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", true, "(2)").ok === false, "2: one weight for each vector");
    ok(E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", true, "(3, 2)").ok === false && E.checkSpan("(1, 0)\n(0, 1)", "(2, 3)", true, "(2, 3)").ok === true, "2: wrong weights rejected, right ones accepted");
    ok(E.checkSpan("(1, 0)", "(0, 1)", false, "").ok === true && E.checkSpan("(1, 0)", "(0, 1)", true, "").ok === false, "2: the claim alone is still checked");
    ok(errKind(() => E.checkSpan("(1, 0)\n(0, 1)", "(2, 3, 4)", true, "")) === "problem", "2: b of another size is a problem error");

    // Issue 3: coordinates check every size.
    ok(errKind(() => E.checkCoordinates("(1, 0)\n(0, 1)", "(2, 3, 4)", "(2, 3)")) === "problem", "third review 3: x in R^3 with a basis of R^2 is a problem error, not Correct");
    ok(errKind(() => E.checkCoordinates("(1, 0)\n(0, 1, 5)", "(2, 3)", "(2, 3)")) === "problem", "3: basis vectors of different sizes are a problem error");
    ok(errKind(() => E.checkCoordinates("(1, 2)\n(2, 4)", "(1, 2)", "(1, 0)")) === "problem", "3: dependent vectors are not a basis");
    ok(errKind(() => E.checkCoordinates("(1, 0, 0)\n(0, 1, 0)", "(1, 2, 3)", "(1, 2)")) === "problem", "3: x outside the span has no coordinates");
    ok(E.checkCoordinates("(3,1)\n(2,1)", "(7,3)", "(1, 2, 0)").ok === false && E.checkCoordinates("(3,1)\n(2,1)", "(7,3)", "(1)").ok === false, "3: extra or missing coordinates are never discarded or filled in");
    ok(E.checkCoordinates("(1, 0, 0)\n(0, 1, 0)", "(1, 2, 0)", "(1, 2)").ok === true, "3: coordinates relative to a basis of a subspace");

    // Issue 4: Gram-Schmidt validates sizes first, then independence.
    const i4 = E.checkGramSchmidt("(1, 0)\n(0, 1)", "(1, 0, 0)\n(0, 1, 0)");
    ok(i4.ok === false && /wrong size/.test(i4.title), "third review 4: w's in R^3 for v's in R^2 are rejected");
    ok(E.checkGramSchmidt("(1, 0, 0)\n(0, 1, 0)", "(1, 0)\n(0, 1)").ok === false, "4: w's in R^2 for v's in R^3 are rejected, with no JavaScript error");
    ok(E.checkGramSchmidt("(1, 1, 0)\n(1, 0, 1)", "(1, 1, 0)\n(1, -1, 2, 0)").ok === false, "4: one w of the wrong size is rejected");
    ok(errKind(() => E.checkGramSchmidt("(1, 2)\n(2, 4)", "(1, 2)\n(0, 0)")) === "problem" && errKind(() => E.checkGramSchmidt("(1, 2)\n(2, 4, 1)", "(1, 2)")) === "problem", "4: dependent or mismatched original vectors are a problem error");
    ok(E.checkGramSchmidt("(1, 1, 0)\n(1, 0, 1)", "(1, 1, 0)\n(1, -1, 2)").ok === true && E.checkGramSchmidt("(1, 1, 0)\n(1, 0, 1)", "(1, 1, 0)\n(1, 0, 1)").ok === false, "4: orthogonality and the spans are still checked");
    ok(E.checkGramSchmidt("(1, 1, 0)\n(1, 0, 1)", "").ok === "info", "4: no answer, no verdict");

    // Issue 5: projection names the condition that fails.
    const i5 = E.checkProjection("(1, 0)", "(1, 1)", "(1, 1)");
    ok(i5.ok === false && /✗ \\\(\\vec\{p\}\\\) is not in/.test(say(i5)) && /✓ \\\(\\vec\{b\} - \\vec\{p\}/.test(say(i5)), "third review 5: p not in W is named as the failure; the residual 0 is orthogonal");
    const i5b = E.checkProjection("(1, 0)", "(1, 1)", "(2, 0)");
    ok(i5b.ok === false && /✓ \\\(\\vec\{p\}\\\) is in/.test(say(i5b)) && /✗ \\\(\\vec\{b\} - \\vec\{p\}/.test(say(i5b)), "5: p in W with b - p not orthogonal is named as that");
    ok(E.checkProjection("(1, 0)", "(1, 1)", "(1, 0, 0)").ok === false && E.checkProjection("(1, 0)", "(1, 1)", "(1, 0)").ok === true, "5: p of the wrong size is rejected; the projection is right");

    // Issue 6: steady states.
    const i6a = E.checkSteadyState("[1 0; 0 1]", "(2, -1)");
    ok(i6a.ok === false && /add up to 1\./.test(say(i6a)) && !/not 1/.test(say(i6a)) && /negative/.test(say(i6a)) && !/[Dd]ivide by the sum/.test(say(i6a)), "third review 6: (2, -1) for I: the sum is 1, an entry is negative, no advice to divide");
    const i6b = E.checkSteadyState("[1 0; 0 1]", "(0, 0)");
    ok(i6b.ok === false && !/[Dd]ivide by the sum \\\(0/.test(say(i6b)) && /zero vector/.test(say(i6b)), "6: (0, 0) is never told to divide by its sum 0");
    ok(errKind(() => E.checkSteadyState("[1 0; 0 2]", "(1, 0)")) === "problem" && errKind(() => E.checkSteadyState("[1/2 1/2 0; 1/2 1/2 1]", "(1/2, 1/2)")) === "problem" && errKind(() => E.checkSteadyState("[2 0; -1 1]", "(0, 1)")) === "problem", "6: a T that is not square or not stochastic is a problem error, never Correct");
    ok(E.checkSteadyState("[0 1/4; 1 3/4]", "(1/5, 4/5, 0)").ok === false, "6: a vector of the wrong size is rejected");
    ok(/Divide by the sum/.test(say(E.checkSteadyState("[0 1/4; 1 3/4]", "(1, 4)"))) && /change all the signs/.test(say(E.checkSteadyState("[0 1/4; 1 3/4]", "(-1, -4)"))), "6: dividing by the sum is advised only when it fixes the vector");
    ok(E.checkSteadyState("[1 0; 0 1]", "(1/3, 2/3)").ok === true && E.checkSteadyState("[0 1/4; 1 3/4]", "").ok === "info", "6: every probability vector is a steady state of I; no answer, no verdict");

    // Issue 7: least squares.
    ok(errKind(() => E.checkLeastSquares("[1; 1]", "(1, 2, 9)", "")) === "problem" && errKind(() => E.checkLeastSquares("[1; 1]", "(1, 2, 9)", "(3/2)")) === "problem", "third review 7: b with 3 entries for a 2-row A is a problem error");
    ok(E.checkLeastSquares("[1; 1]", "(1, 2)", "(3/2, 0)").ok === false && E.checkLeastSquares("[1; 1]", "(1, 2)", "(3/2)").ok === true, "7: x of the wrong size is rejected");

    // Issue 8: diagonalization of a rectangular matrix.
    ok(errKind(() => E.checkDiagonalization("[1 0 7; 0 2 8]", "[1 0; 0 1]", "[1 0; 0 2]")) === "problem", "third review 8: a 2 x 3 A is a problem error, not a TypeError");
    ok(E.checkDiagonalization("[1 2; 3 -4]", "[2 -1 0; 1 3 0]", "[2 0; 0 -5]").ok === false && E.checkDiagonalization("[1 2; 3 -4]", "[2 -1; 1 3]", "").ok === "info", "8: P of the wrong size is rejected; a missing D is not a verdict");

    // Issue 9: the foundations reject sizes that do not fit.
    const A = M("[1 2; 3 4]");
    ok(errKind(() => E.mulVec(A, v(1))) === "problem" && errKind(() => E.mulVec(A, v(1, 2, 3))) === "problem", "third review 9: mulVec rejects short and long vectors (no truncation)");
    ok(errKind(() => E.mulMat(A, M("[1 2 3]"))) === "problem", "9: mulMat rejects inner sizes that do not match");
    ok(errKind(() => E.dot(v(1, 2), v(1, 2, 3))) === "problem" && errKind(() => E.add(v(1), v(1, 2))) === "problem" && errKind(() => E.sub(v(1, 2), v(1))) === "problem", "9: dot, add and sub reject vectors of different sizes");
    ok(errKind(() => E.solve(A, v(1, 2, 3))) === "problem" && errKind(() => E.columns([v(1, 2), v(1, 2, 3)])) === "problem" && errKind(() => E.columns([])) === "problem", "9: solve and columns check sizes");
    ok(errKind(() => E.det(M("[1 2 3; 4 5 6]"))) === "problem" && errKind(() => E.rref([v(1, 2), v(1)])) === "problem" && errKind(() => E.fromInts([[1, 2], [3]])) === "problem", "9: det, rref and matrix construction check shapes");
    ok(!E.equal(A, M("[1 2 0; 3 4 0]")) && errKind(() => E.mulVec([[E.Q.of(1), 2]], v(1, 1))) === "problem", "9: matrices of different sizes are not equal; an entry that is not a number is rejected");
    ok(E.mulVec(A, v(1, 1)).map(String).join() === "3,7" && E.dot(v(1, 2), v(3, 4)).toString() === "11", "9: sizes that fit still compute");

    // The audit: the other checks.
    ok(E.checkInverse("[2 -7; 5 -18]", "").ok === false && E.checkInverse("[1 2; 2 4]", "").ok === true, "audit: an empty inverse means not invertible, and is checked as that claim");
    ok(errKind(() => E.checkInverse("[1 2 3; 4 5 6]", "")) === "problem" && errKind(() => E.checkDeterminant("[1 2 3; 4 5 6]", "1")) === "problem" && errKind(() => E.checkEigen("[1 2 3; 4 5 6]", "(1, 1)", "1")) === "problem", "audit: non-square matrices are problem errors");
    ok(errKind(() => E.checkMatMul("[1 2; 3 4]", "[1 2 3]", "")) === "problem" && errKind(() => E.checkProduct("[1 2; 3 4]", "(1, 2, 3)", "(1, 1)")) === "problem", "audit: products of sizes that do not fit are problem errors");
    ok(E.checkProduct("[1 2; 3 4]", "(1, 1)", "").ok === "info" && E.checkProduct("[1 2; 3 4]", "(1, 1)", "(3, 7, 0)").ok === false, "audit: matrix-vector product: no answer, no verdict; an extra entry is wrong");
    ok(E.checkEigen("[2 1; 1 2]", "(1, 1, 0)", "3").ok === false, "audit: an eigenvector of the wrong size is wrong, not a format error");
    ok(E.checkSolution("[1 0 1 | 2; 0 1 1 | 3]", "(2, 3, 0, 0)", "").ok === false && E.checkSolution("[1 0 1 | 2; 0 1 1 | 3]", "", "").ok === false, "audit: a solution of the wrong size, or no solution claimed for a consistent system, is wrong");
    ok(E.checkSolution("[1 0 | 2; 0 1 | 3]", "(2, 3)", "(1, 0)").ok === false, "audit: directions for a unique solution are wrong");
    ok(errKind(() => E.parseVectors("(1, 2)\n3 4")) === "format", "audit: nothing typed is silently ignored (a vector outside brackets)");

    // Practice problems: contradictions, unanswered questions, internal errors.
    const find = (kind, test) => { for (let s = 1; s < 400; s++) { const p = E.makeProblem(kind, s); if (test(p)) return p; } return null; };
    const noSol = find("solve", (p) => p.answer.cons === "no");
    ok(noSol && noSol.check({ cons: "no", p: "1, 2, 3", dirs: "" })[0] === false, "practice: no solution with a solution given is a contradiction");
    const notInv = find("inverse", (p) => p.answer.inv === "no");
    ok(notInv && notInv.check({ inv: "no", B: "[1 0 0; 0 1 0; 0 0 1]" })[0] === false, "practice: not invertible with an inverse given is a contradiction");
    const ind = find("independence", (p) => p.answer.ind === "yes");
    ok(ind && ind.check({ ind: "yes", w: "1, 1" + ", 1".repeat(Math.max(0, ind.inputs[1].label.match(/\d+/)[0] - 2)) })[0] === false, "practice: independent with weights given is a contradiction");
    const notIn = find("in-range", (p) => p.answer.inr === "no");
    ok(notIn && notIn.check({ inr: "no", x: "1, 1" })[0] === false, "practice: not in the range with an x given is a contradiction");
    const nonlinear = find("linear-or-not", (p) => p.answer.lin === "no");
    ok(nonlinear && nonlinear.check({ lin: "no", A: "[1 0; 0 1]" })[0] === false, "practice: not linear with a matrix given is a contradiction");
    ok(errKind(() => find("span", () => true).check({ ins: "", w: "1, 1" })) === "format", "practice: an unanswered Yes/No is never read as No");
    ok(errKind(() => E.makeProblem("product", 3).check({ C: "" })) === "format", "practice: an empty answer is not a verdict");
    ok(errKind(() => E.safe(() => { throw new TypeError("x is undefined"); })({})) === "internal" && errKind(() => E.safe(() => [1, "?"])({})) === "internal", "practice: an error in the companion is reported as one, not as a wrong answer");
}

// The content audit: the choices of every multiple-choice question are
// shuffled when shown, and the right answer, the feedback, the reveal and
// the record all follow each choice's index in the content.
{
    // Every question of the content: the concept questions, and the
    // prediction and follow-up of each activity (read with Python's tomllib).
    const script = `
import glob, json, tomllib, sys
out = []
for f in sorted(glob.glob(sys.argv[1] + "/ch*.toml")):
    d = tomllib.load(open(f, "rb"))
    out += [dict(id=q["id"], choices=q["choices"], feedback=q["feedback"], answer=q["answer"]) for q in d.get("quiz", [])]
    for e in d.get("explore", []):
        out.append(dict(id=e["id"] + ":predict", choices=e["choices"], feedback=e["feedback"], answer=e["answer"]))
        f2 = e["followup"]
        out.append(dict(id=e["id"] + ":followup", choices=f2["choices"], feedback=f2["feedback"], answer=f2["answer"]))
print(json.dumps(out))`;
    const folder = new URL("./content", import.meta.url).pathname;
    const questions = JSON.parse(execFileSync("python3", ["-c", script, folder], { encoding: "utf8" }));
    ok(questions.length >= 112 + 2 * 14, `shuffle: every question read (${questions.length})`);
    let seed = 12345;
    const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    let mapped = 0, broken = [];
    for (const q of questions) {
        const n = q.choices.length;
        const where = new Array(n).fill(0);
        for (let t = 0; t < 200; t++) {
            const order = shuffledOrder(n, random);
            const shown = presentChoices(q, order);
            // What the page does: a radio button per shown choice, its value
            // the index; a choice is right when its value is the answer, and
            // its feedback is the content's feedback for that index.
            const good = order.length === n && new Set(order).size === n
                && shown.every((c, k) => c.index === order[k] && c.text === q.choices[c.index] && c.feedback === q.feedback[c.index] && c.right === (c.index === q.answer))
                && shown.filter((c) => c.right).length === 1
                && shown.find((c) => c.right).feedback === q.feedback[q.answer];
            if (good) mapped++; else broken.push(q.id);
            where[shown.findIndex((c) => c.right)]++;
        }
        // The right answer is shown in every position.
        if (!where.every((w) => w > 0)) broken.push(q.id + " (position)");
    }
    ok(broken.length === 0, `shuffle: every choice keeps its text, feedback and rightness, the right answer appears in every position (${mapped} presentations)`);
    if (broken.length) console.log(broken.slice(0, 5));
    // Uniform: over many shuffles of four choices, each choice is in each place about a quarter of the time.
    const counts = [0, 0, 0, 0].map(() => [0, 0, 0, 0]);
    for (let t = 0; t < 8000; t++) shuffledOrder(4, random).forEach((i, k) => counts[i][k]++);
    ok(counts.every((row) => row.every((c) => c > 1700 && c < 2300)), "shuffle: every order is about equally likely");
    ok(shuffledOrder(4, () => 0.999999).join() !== "" && shuffledOrder(1).join() === "0" && shuffledOrder(4, () => 1).every((i) => i >= 0 && i < 4), "shuffle: edge values of the random numbers still give a permutation");
    try { presentChoices({ choices: ["a", "b"], feedback: ["x", "y"], answer: 0 }, [0, 0]); ok(false, "shuffle: a bad order"); } catch { ok(true, "shuffle: an order that is not a permutation is refused"); }
}

// Mathematics as plain text (core.js untex): menus, names read by screen
// readers, the status line.  Text outside \( \) is left as it is.
{
    const cases = [
        ["\\(A\\vec{x}\\)", "Ax"], ["\\(\\vec{b}_1\\)", "b₁"], ["\\(\\R^n\\)", "Rⁿ"], ["\\(\\R^2\\)", "R²"],
        ["\\(\\vec{b}_{\\parallel}\\)", "b∥"], ["\\([\\vec{x}]_{\\mathcal{B}}\\)", "[x]_B"], ["\\(A = PDP^{-1}\\)", "A = PDP⁻¹"],
        ["\\(\\operatorname{Col} A\\)", "Col A"], ["\\(T(\\vec{e}_1)\\)", "T(e₁)"], ["\\(2 \\times 2\\)", "2 × 2"],
        ["\\(c_1\\vec{b}_1 + c_2\\vec{b}_2 - \\vec{x}\\)", "c₁b₁ + c₂b₂ − x"], ["\\(\\vec{S}_{12}\\)", "S₁₂"], ["\\(x^{-2}\\)", "x⁻²"],
        ["\\(\\vec{S}_0, \\vec{S}_1, \\ldots, \\vec{S}_{12}\\)", "S₀, S₁, …, S₁₂"], ["\\(T(\\vec{0}) \\neq \\vec{0}\\)", "T(0) ≠ 0"],
        ["\\(\\theta\\) (the line \\(W\\))", "θ (the line W)"], ["\\(\\text{steady state}\\)", "steady state"],
        ["Subspaces of \\(\\R^n\\)", "Subspaces of Rⁿ"], ["A basis of \\(\\operatorname{Nul} A\\)", "A basis of Nul A"],
        ["\\(\\{1, x, x^2\\}\\)", "{1, x, x²}"], ["\\(Q\\vec{x} = -\\vec{x}\\)", "Qx = −x"], ["\\(A^T A\\)", "Aᵀ A"],
        ["a - b, as typed: T(x, y) = (x - y, 2x)", "a - b, as typed: T(x, y) = (x - y, 2x)"], ["", ""],
        ["\\(\\|T(\\vec{e}_1)\\| = \\sqrt{5}\\)", "‖T(e₁)‖ = √5"], ["\\(\\sqrt{a + b}\\)", "√(a + b)"], ["\\((\\tfrac13, \\frac{1}{3})\\)", "(1/3, 1/3)"], ["\\(\\tfrac12 H + \\tfrac16 B\\)", "1/2 H + 1/6 B"], ["\\(\\frac{3}{2}\\)", "3/2"],
    ];
    for (const [tex, want] of cases) ok(untex(tex) === want, `plain text of ${tex}: ${untex(tex)} (wanted ${want})`);
    ok(untex(null) === "" && untex(undefined) === "" && untex(12) === "12", "plain text of nothing, and of a number");
    ok(!/[\\{}]/.test(cases.map(([tex]) => untex(tex)).join(" ").replace("{1, x, x²}", "")), "plain text has no TeX left");
}

// The words of a Predict–Explore–Explain activity (explore.js): every name in
// them is typeset once when the picture opens, and each line has a twin in
// plain text for screen readers.
{
    const act = {
        id: "t", name: "A", picture: "square", matrix: ["1", "k", "2", "2*k"],
        params: [{ name: "k", label: "\\(k\\)", min: -2, max: 2, step: 0.5, start: 1 }, { name: "a", label: "\\(\\alpha\\) (the vector \\(\\vec{x}\\))", min: 0, max: 350, step: 10, start: 60, unit: "°" }],
        columns: ["\\(A\\vec{e}_1\\)", "\\(A\\vec{e}_2\\)"],
        lines: [{ through: ["1", "2"], label: "\\(\\operatorname{Col} A\\)" }],
        vectors: [{ at: ["cos(a*deg)", "sin(a*deg)"], label: "\\(\\vec{x}\\)", image: "\\(A\\vec{x}\\)" }],
        points: [{ at: ["1", "1"], label: "\\(\\vec{b}\\)" }, { at: ["0", "1"], label: "steady state" }],
        show: ["matrix", "images", "det", "lengths", "angle", "shape", "vectors", "outputs", "target", "residual", "area"],
    };
    const w = wordsOf(act);
    ok(w.states === 20 && w.unknown.length === 0 && w.raw.length === 0, `activity words: every name is known, no TeX in the plain twins (${JSON.stringify(w.unknown)} ${JSON.stringify(w.raw).slice(0, 200)})`);
    ok(w.first[0][0] === "The matrix" && w.first[0][1] === "[1  1;  2  2]", "activity words: the matrix in plain text");
    ok(w.first.some(([term, text]) => term === "Columns" && text === "Ae₁ = (1, 2), Ae₂ = (1, 2)"), "activity words: the columns by their names");
    ok(w.first.some(([term, text]) => term === "x and Ax" && /^x = \(0\.5, 0\.866\), Ax = \(1\.366, 2\.732\)/.test(text)), "activity words: a vector and its image");
    ok(w.sliders[0][0] === "k = 1" && w.sliders[1][0] === "α = 60°" && w.sliders[1][1] === "α (the vector x) = 60 degrees", "activity words: the sliders, shown and said");
    ok(w.names.includes("A\\vec{x}") && w.names.includes("\\vec{0}") && w.names.includes("A\\vec{e}_1") && w.names.includes("\\operatorname{Col} A") && w.names.includes("\\alpha"), "activity words: the names to typeset");
    // an orbit (a Markov chain), with the default names
    const chain = { id: "m", name: "T", picture: "plain", matrix: ["1-p", "0.2", "p", "0.8"], params: [{ name: "p", label: "\\(p\\) (from state 1 to 2)", min: 0.1, max: 0.9, step: 0.1, start: 0.3 }],
        vectors: [{ at: ["1", "0"], label: "\\(\\vec{S}\\)", steps: 12 }], points: [{ at: ["0.2/(p+0.2)", "p/(p+0.2)"], label: "steady state" }], show: ["matrix", "orbit"] };
    const c = wordsOf(chain);
    ok(c.unknown.length === 0 && c.raw.length === 0 && c.names.includes("\\vec{S}_{12}") && c.names.includes("\\vec{S}_{0}"), "activity words: the steps of a chain are named ahead");
    ok(c.first.some(([term, text]) => term === "The first steps" && text.startsWith("S₀ = (1, 0); S₁ = (0.7, 0.3); ") && text.includes("… S₁₂ = ")), "activity words: the steps in plain text");
    ok(c.first.some(([term, text]) => term === "Steady state" && text.startsWith("(0.4, 0.6)")), "activity words: the steady state");
    // the default names: T(e1), T(e2), x and T(x)
    const plainAct = { id: "d", matrix: ["1", "0", "0", "1"], params: [{ name: "k", label: "\\(k\\)", min: 0, max: 1, step: 1, start: 0 }], vectors: [{ at: ["1", "k"] }], show: ["images", "vectors"] };
    const d = wordsOf(plainAct);
    ok(d.unknown.length === 0 && d.first[0][1] === "T(e₁) = (1, 0), T(e₂) = (0, 1)" && d.first[1][0] === "x and T(x)" && /T\(x\) = x: it stays where it is/.test(d.first[1][1]), "activity words: the default names");
}

// Pictures of an accepted construction (figures.js, December 13, 2026):
// the picture as data.  It is drawn from the student's own numbers, its
// summary is exact, and it never decides anything: for values that cannot
// make a picture there is none.
{
    const samples = {
        "cx2-common-span": { p1: "(1, 0, 0)\n(1, 1, 0)", p2: "(0, 0, 1)\n(0, 1, 1)", b: "(0, 1, 0)", c: "(-1, 1)", d: "(-1, 1)" },
        "cx3-onto-dependent": { a: "[1 0 0; 0 1 0]", u: "(1, 0, 0)", v: "(1, 0, 1)" },
        "cx5-same-nul": { a: "[1 0 0; 0 1 0; 0 0 0]", b: "[1 0 0; 0 0 0; 0 1 0]" },
        "cx6-area-length": { a: "[2 1; 1 1]" },
        "cx9-no-convergence": { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1/3, 1/3, 1/3)", v: "(1, 0, 0)" },
        "cx10-oblique-projection": { p: "[1 1; 0 0]", b: "(0, 1)", w: "(1, 0)" },
    };
    ok(Object.keys(CONSTRUCT).filter(hasFigure).sort().join(" ") === Object.keys(samples).sort().join(" "), "figures: the six tasks of the brief have a picture, and no other");
    const text = (fig) => fig.words.map(([term, line]) => `${term}: ${line}`).join(" | ");
    for (const [id, values] of Object.entries(samples)) {
        ok(checkConstruction(id, values).ok, `figures: the sample of ${id} is an accepted construction`);
        const fig = figureOf(id, values);
        ok(fig && fig.caption && fig.panels.length >= 1 && fig.words.length >= 3, `figures: ${id} has a picture, a caption and a description in words`);
        if (!fig) continue;
        const all = [fig.caption, ...fig.panels.map((p) => p.heading), ...fig.words.flat()];
        ok(all.every((t) => (t.match(/\\\(/g) || []).length === (t.match(/\\\)/g) || []).length), `figures: ${id}: formulas are closed`);
        ok(all.every((t) => !/[\\{}]|NaN|undefined|Infinity/.test(untex(t).replace(/\{[^{}]*\}/g, ""))), `figures: ${id}: the words have a plain form for screen readers`);
        ok(figureNames(fig).every((n) => n && !n.includes("\\(")) && figureNames(fig).length >= 2, `figures: ${id}: its labels are names in TeX`);
        const coords = JSON.stringify(fig.panels);
        ok(!/null|NaN/.test(coords), `figures: ${id}: every coordinate is a number`);
        // Domain and codomain are never in the same axes.
        ok(fig.panels.every((p) => ["plane", "space", "simplex", "graph"].includes(p.kind) && p.heading), `figures: ${id}: each panel is a space with a heading`);
    }
    // Chapter 10, the example drawn in the brief: P = [1 1; 0 0], b = (1, 2).
    const oblique = figureOf("cx10-oblique-projection", { p: "[1 1; 0 0]", b: "(1, 2)", w: "(1, 0)" });
    const P10 = oblique.panels[0];
    ok(JSON.stringify(P10.vectors.map((a) => a.to)) === "[[1,2],[3,0]]" && JSON.stringify(P10.points[0].at) === "[1,0]" && JSON.stringify(P10.lines[0].dir) === "[1,0]", "figures: oblique projection: b = (1, 2), Pb = (3, 0), the foot of the perpendicular (1, 0), the line W");
    ok(JSON.stringify(P10.segments.map((x) => [x.from, x.to, x.cls])) === '[[[1,2],[3,0],"fc"],[[1,2],[1,0],"fe"]]', "figures: oblique projection: the residual segment, and the perpendicular drop beside it");
    ok(/P\\vec\{b\} = \(3, 0\)/.test(text(oblique)) && /\\vec\{b\} - P\\vec\{b\} = \(-2, 2\)/.test(text(oblique)) && /= -2\\\), not 0/.test(text(oblique)) && /\\vec\{b\}_\{\\parallel\} = \(1, 0\)/.test(text(oblique)), "figures: oblique projection: the exact numbers of the brief's figure");
    // a slanted line, with fractions: P projects onto Span{(1, 1)} along (1, 0)
    const slanted = figureOf("cx10-oblique-projection", { p: "[0 1; 0 1]", b: "(3, 0)", w: "(1, 1)" });
    ok(/\\vec\{b\}_\{\\parallel\} = \(\\frac\{3\}\{2\}, \\frac\{3\}\{2\}\)/.test(text(slanted)) && /P\\vec\{b\} = \(0, 0\)/.test(text(slanted)), "figures: oblique projection: an exact foot with fractions");
    // Chapter 2: the common line is the cross product of the two normals, and b is on it.
    const spans = figureOf("cx2-common-span", { p1: "(1, 0, 0)\n(0, 1, 0)", p2: "(1, 1, 1)\n(1, 1, 2)", b: "(2, 2, 0)", c: "(2, 2)", d: "(4, -2)" });
    ok(/plane \\\(x_3 = 0/.test(text(spans)) && /plane \\\(x_1 - x_2 = 0/.test(text(spans)) && /Span\}\\\{\(1, 1, 0\)\\\}/.test(text(spans)) && /\(2, 2, 0\) = 2\\,\(1, 1, 0\)/.test(text(spans)), "figures: common span: the two planes, their line, and b as a multiple of its direction");
    ok(spans.panels[0].planes.length === 2 && spans.panels[0].vectors.length === 5 && JSON.stringify(spans.panels[0].lines[0].dir) === "[1,1,0]", "figures: common span: two planes, four generators and b, the common line");
    // Chapter 3: the difference of the inputs is on the null line; two panels.
    const onto = figureOf("cx3-onto-dependent", { a: "[1 2 0; 0 0 1]", u: "(3, 0, 1)", v: "(1, 1, 1)" });
    ok(onto.panels.length === 2 && onto.panels[0].kind === "space" && onto.panels[1].kind === "plane" && /domain/.test(onto.panels[0].heading) && /codomain/.test(onto.panels[1].heading), "figures: onto, not one-to-one: the domain and the codomain apart");
    ok(/Nul\} A = \\operatorname\{Span\}\\\{\(2, -1, 0\)/.test(text(onto)) && /\(2, -1, 0\)\\\) is on that line/.test(text(onto)) && /= \(3, 1\)/.test(text(onto)) && JSON.stringify(onto.panels[1].vectors[0].to) === "[3,1]", "figures: onto, not one-to-one: the null line, the difference on it, the common output");
    // Chapter 5: one null line, two planes, and a column of B outside Col A.
    const nul = figureOf("cx5-same-nul", samples["cx5-same-nul"]);
    ok(/Span\}\\\{\(0, 0, 1\)/.test(text(nul)) && /plane \\\(x_3 = 0/.test(text(nul)) && /plane \\\(x_2 = 0/.test(text(nul)) && /Column 2 of \\\(B\\\), \\\(\(0, 0, 1\)/.test(text(nul)), "figures: same null space: the line, the two planes, and a witness column");
    ok(nul.panels.length === 2 && nul.panels[1].planes.length === 2 && /domain/.test(nul.panels[0].heading) && /codomain/.test(nul.panels[1].heading), "figures: same null space: inputs and outputs apart");
    // Chapter 6: the exact area and squared lengths.
    const area = figureOf("cx6-area-length", { a: "[2 1; 1 1]" });
    ok(/= 1\\\)\./.test(area.words[0][1]) && /= 5\\\), so .* = \\sqrt\{5\}/.test(area.words[1][1]) && /= 2\\\), so .* = \\sqrt\{2\}/.test(area.words[1][1]), "figures: area and length: area 1, squared lengths 5 and 2");
    ok(/= 25\\\), so [^;]* = 5\\\)/.test(figureOf("cx6-area-length", { a: "[3 2; 4 3]" }).words[1][1]), "figures: area and length: a whole length is written as a whole number");
    ok(JSON.stringify(area.panels[0].polygons[1].points) === "[[0,0],[2,1],[3,2],[1,1]]", "figures: area and length: the image of the unit square");
    // Chapter 9: the transitions, the orbit of three points, the steady state.
    const chain = figureOf("cx9-no-convergence", samples["cx9-no-convergence"]);
    ok(chain.panels[0].kind === "graph" && JSON.stringify(chain.panels[0].edges) === '[{"from":0,"to":1,"name":"1"},{"from":1,"to":2,"name":"1"},{"from":2,"to":0,"name":"1"}]', "figures: Markov cycle: the three moves, each with its probability");
    ok(JSON.stringify(chain.panels[1].orbit.map((p) => p.at)) === "[[1,0,0],[0,1,0],[0,0,1]]" && chain.panels[1].points[0].at.every((x) => Math.abs(x - 1 / 3) < 1e-12), "figures: Markov cycle: the orbit of v and the fixed distribution");
    const lazy = figureOf("cx9-no-convergence", { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1/3, 1/3, 1/3)", v: "(1/2, 1/2, 0)" });
    ok(/T\\vec\{v\} = \(0, \\frac\{1\}\{2\}, \\frac\{1\}\{2\}\)/.test(text(lazy)), "figures: Markov cycle: the orbit of another starting vector, exactly");
    // No picture, never an error: other tasks, unreadable values, degenerate ones.
    ok(figureOf("cx1-no-solutions", { aug: "[1 0 0 | 1; 1 0 0 | 2]" }) === null && figureOf("nothing", {}) === null, "figures: a task without a picture has none");
    ok(figureOf("cx10-oblique-projection", { p: "junk", b: "(1, 2)" }) === null && figureOf("cx10-oblique-projection", {}) === null && figureOf("cx10-oblique-projection", { p: "[0 0; 0 0]", b: "(1, 2)", w: "(1, 0)" }) === null, "figures: values that cannot make a picture give none (unreadable, missing, a zero matrix)");
    ok(figureOf("cx5-same-nul", { a: "[1 0 0; 0 1 0; 0 0 1]", b: "[1 0 0; 0 1 0; 0 0 1]" }) === null && figureOf("cx2-common-span", { p1: "(1, 0, 0)\n(2, 0, 0)", p2: "(0, 0, 1)\n(0, 1, 1)", b: "(0, 1, 0)" }) === null, "figures: degenerate constructions (no null line, a pair that spans no plane) give none");
    // helpers
    ok(primitive([E.Q.parse("2/3"), E.Q.parse("-4/3"), E.Q.parse("0")]).map(String).join(",") === "1,-2,0" && primitive([E.Q.parse("-2"), E.Q.parse("4")]).map(String).join(",") === "1,-2", "figures: a direction with whole entries, no common factor, first entry positive");
    const angle = bestAngle(spans.panels[0]);
    ok(angle % 10 === 0 && angle >= 10 && angle < 360, "figures: a starting angle for a picture of R^3");
    // random accepted constructions of the oblique projection: the geometry holds
    let seed = 7, bad = 0, drawn = 0;
    const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed % (2 * n + 1)) - n; };
    for (let trial = 0; trial < 400; trial++) {
        // P = u w^T / (w . u): a projection onto Span{u} (rank 1, P^2 = P), integer when w . u is 1 or -1
        const u = [rnd(3), rnd(3)], w = [rnd(3), rnd(3)], s = u[0] * w[0] + u[1] * w[1];
        if (Math.abs(s) !== 1) continue;
        const P = [[u[0] * w[0] * s, u[0] * w[1] * s], [u[1] * w[0] * s, u[1] * w[1] * s]];
        const b = [rnd(4), rnd(4)];
        const values = { p: `[${P[0].join(" ")}; ${P[1].join(" ")}]`, b: `(${b.join(", ")})`, w: `(${u.join(", ")})` };
        let accepted = false;
        try { accepted = checkConstruction("cx10-oblique-projection", values).ok; } catch (error) { accepted = false; }
        if (!accepted) continue;
        const fig = figureOf("cx10-oblique-projection", values);
        if (!fig) { bad++; continue; }
        drawn++;
        const panel = fig.panels[0], d = panel.lines[0].dir, foot = panel.points[0].at, Pb = panel.vectors[1].to;
        const cross2 = (a, c) => a[0] * c[1] - a[1] * c[0];
        if (Math.abs(cross2(foot, d)) > 1e-9 || Math.abs(cross2(Pb, d)) > 1e-9) bad++;                                  // both on W
        if (Math.abs((b[0] - foot[0]) * d[0] + (b[1] - foot[1]) * d[1]) > 1e-9) bad++;                                 // the drop is perpendicular
        if (Math.abs((b[0] - Pb[0]) * d[0] + (b[1] - Pb[1]) * d[1]) < 1e-9) bad++;                                     // the residual is not
        if (Math.abs(Pb[0] - (P[0][0] * b[0] + P[0][1] * b[1])) > 1e-9 || Math.abs(Pb[1] - (P[1][0] * b[0] + P[1][1] * b[1])) > 1e-9) bad++;
    }
    ok(drawn >= 40 && bad === 0, `figures: oblique projection: ${drawn} accepted constructions made at random are drawn, each with the right geometry (${bad} wrong)`);
}

// The student walkthrough of December 13, 2026 (build d3e7e2f): one test
// for each error it found in the engine, the page helpers and the mastery map.
{
    const { verdictParts, ROUNDED, Keywords, words } = await import("./site/core.js");
    const fmtErr = (f) => { try { f(); return null; } catch (e) { return e; } };
    // 1. An empty entry of a vector is a format problem, not a shorter vector.
    for (const t of ["(0, , 0)", "(, -1, 0)", "(1, 2,)", "1, , 2"]) {
        const e = fmtErr(() => E.parseVector(t));
        ok(e && e.name === "InputError", `walkthrough 1: "${t}" is a format problem (${e && e.message})`);
    }
    ok(E.parseVector("(0 -4 0)").length === 3 && E.parseVector("[0; -4; 0]").length === 3 && E.parseVector("0, -4, 0").length === 3, "walkthrough 1: vectors without an empty entry are read as before");
    {
        const p = E.makeProblem("image", 3);
        const e = fmtErr(() => p.check({ y: "(0, , 0)" }));
        ok(e && e.name === "InputError", "walkthrough 1: a practice answer with an empty entry is a format message, never a verdict");
    }
    // 2. No literal semicolon between two vectors or two numbers in what a practice problem shows.
    {
        let bad = [];
        for (const k of Object.keys(E.PRACTICE_KINDS)) for (let seed = 1; seed <= 40; seed++) {
            const p = E.makeProblem(k, seed);
            const shown = [p.prompt, ...p.solution].join(" ");
            if (/[}\d];(\\vec|\d|0)/.test(shown)) bad.push(`${k}/${seed}`);
            const wrong = Object.fromEntries(p.inputs.map((i) => [i.name, i.type === "yesno" ? "yes" : i.type === "matrix" ? "[1]" : "(1)"]));
            try { const v = p.check(wrong); if (/[}\d];(\\vec|\d)/.test(v[1])) bad.push(`${k}/${seed}: feedback`); } catch (e) { /* a format problem */ }
        }
        ok(!bad.length, `walkthrough 2: no "v1;v2" or "0;0" in prompts, answers or feedback (${bad.slice(0, 3).join(", ")})`);
        ok(/\;/.test(E.makeProblem("change-of-basis", 3).solution[0]), "walkthrough 2: the change of basis answer keeps its TeX spaces");
    }
    // 5-8. Wording of the checks.
    {
        const A = "[1 2 1; 2 4 3; 3 6 4]";
        const two = E.checkBasis(A, "col", "(1, 0, 0)\n(0, 1, 0)");
        const twoText = (two.lines || []).join(" ");
        ok(/are not combinations/.test(twoText) && !/is not a combination/.test(twoText), `walkthrough 5: "Vectors 1 and 2 are not combinations" (${twoText})`);
        const one = E.checkBasis(A, "col", "(1, 0, 0)\n(1, 2, 3)");
        ok(/Vector 1 is not a combination/.test((one.lines || []).join(" ")), "walkthrough 5: one vector, singular verb");
        const nul2 = E.checkBasis("[1 0 0; 0 0 0; 0 0 0]", "nul", "(1, 0, 0)\n(1, 1, 0)");
        ok(/do not satisfy/.test((nul2.lines || []).join(" ")), "walkthrough 5: two vectors do not satisfy Ax = 0");
        const nl = E.checkMatrixOfT("T(x, y) = (x + 1, y)", "");
        ok(!/neither/.test(nl.lines.join(" ")) && /no constant term/.test(nl.lines.join(" ")), "walkthrough 6: no dangling “neither”");
        const nb = E.checkBasis(A, "nul", "(-2, 1, 0)");
        ok(nb.ok === true && /it forms a basis/.test(nb.lines[0]) && !/they/.test(nb.lines[0]), `walkthrough 7: one vector forms a basis (${nb.lines[0]})`);
        const short = fmtErr(() => E.parseMatrix("[1 2; 3]"));
        ok(short && /has 1 entry; row 1 has 2 entries/.test(short.message), `walkthrough 7: "1 entry" (${short && short.message})`);
        const ind = E.checkIndependence("(1, 2, 3)\n(4, 5, 6)\n(7, 8, 9)", true, "");
        ok(/^✗ You answered that the set is independent; it is linearly dependent/.test(ind.lines[0]), `walkthrough 8: the cross goes with the student's answer (${ind.lines[0]})`);
    }
    // 9. The characteristic polynomial and combinations as the notes write them.
    {
        let bad = [];
        for (let seed = 1; seed <= 60; seed++) {
            const p = E.makeProblem("eigenvalues", seed), t = p.solution[0];
            if (/- \(|\+ \(-|\(\\lambda - \(|\\lambda - 0\)|1\\lambda|\+ -/.test(t)) bad.push(`${seed}: ${t}`);
            const w = p.check({ l: "100, 200" })[1];
            if (/- \(|\+ \(-/.test(w)) bad.push(`${seed} feedback: ${w}`);
            const sp = E.makeProblem("span", seed).solution.join(" ");
            if (/\(-[^)]*\)\\vec|[^\d]1\\vec|[^\d.]0\\vec/.test(sp)) bad.push(`span ${seed}: ${sp}`);
        }
        ok(!bad.length, `walkthrough 9: λ² + λ - 12 = (λ - 3)(λ + 4), -2v₁ + v₂ (${bad.slice(0, 2).join(" | ")})`);
    }
    // 10. One verdict, said once.
    {
        const v = (r, t, w) => { const x = verdictParts(r, t, w); return x.merged ? x.head + x.rest : x.head + " | " + x.rest; };
        ok(v(true, "Right (Definition 1.5).") === "✓ Right (Definition 1.5).", "walkthrough 10: Right said once");
        ok(v(false, "Not quite: xy is a product.") === "✗ Not quite: xy is a product.", "walkthrough 10: Not quite said once");
        ok(v(true, "Right: (BA)^2 = BA.", "Right, with a hint") === "✓ Right, with a hint: (BA)^2 = BA.", "walkthrough 10: with a hint");
        ok(v(false, "It is both.") === "✗ Not this one. | It is both.", "walkthrough 10: feedback without the word keeps its own sentence");
        ok(ROUNDED.test("(0.7143, 0.2857)") && !ROUNDED.test("(0.5, 1.25)") && !ROUNDED.test("[0.9 0.2; 0.1 0.8]"), "walkthrough 4: rounded decimals are recognized");
    }
    // 11. Sizes typed as 3x3 match the 3 × 3 of the notes; "inversion" is "inverse".
    {
        const w = words("How do you compute the inverse of a 3x3 matrix?").join(" ");
        ok(/\b3 3\b/.test(w) && /\binverse\b/.test(w), `walkthrough 11: query words (${w})`);
        ok(words("The Matrix Inversion Algorithm").includes("inverse"), "walkthrough 11: inversion is read as inverse");
    }
    // 14. One right answer and one miss put right is Developing, not Review next.
    {
        const DAY = 864e5, now = Date.UTC(2027, 0, 20);
        const content = { topics: [{ key: "a", section: "s1" }], quiz: [{ id: "a1", topic: "a", level: 1 }, { id: "a2", topic: "a", level: 1 }, { id: "a3", topic: "a", level: 2 }], explore: [] };
        const st = (log) => masteryMap({ log, answered: {}, quiz: {}, practice: {} }, content, { now }).rows[0].state;
        const q = (id, r, daysAgo) => ({ q: id, topic: "a", lv: 1, r, t: now - daysAgo * DAY });
        ok(st([q("a1", 1, 1), q("a2", 0, 0), { q: "a2", topic: "a", c: 1, t: now }]) === "developing", "walkthrough 14: one right and one miss put right is developing");
        ok(st([q("a1", 1, 1), q("a2", 0, 0)]) === "review", "walkthrough 14: one right and one miss left wrong is still review next");
        ok(st([q("a2", 0, 0), { q: "a2", topic: "a", c: 1, t: now }]) === "review", "walkthrough 14: a single miss put right is still review next");
    }
}

console.log(`engine: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
}
