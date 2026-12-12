// Tests of the companion's math engine (site/engine.js).
//
//   node scripts/companion/engine-test.js
//
// Exit status 1 if a test fails.  build.py runs it before building.

import * as E from "./site/engine.js";
import { compile, fmt } from "./site/explore.js";
import { masteryMap, topicState, weight } from "./site/mastery.js";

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
    const state = (log, extra = {}) => {
        const m = masteryMap(Object.assign({ log, answered: {}, quiz: {}, practice: {} }, extra), content, { now });
        return Object.fromEntries(m.rows.map((r) => [r.topic.key, r.state]));
    };
    ok(state([]).a === "new" && state([]).c === "new", "mastery: no answers, not started");
    ok(state([q("a1", "a", 1, 1, 0)]).a === "developing", "mastery: one right answer, developing");
    ok(state([q("a1", "a", 1, 1, 0), q("a3", "a", 1, 1, 0), q("a1", "a", 1, 1, 0)]).a === "developing", "mastery: no harder question right yet, developing");
    ok(state([q("a1", "a", 1, 1, 0), q("a2", "a", 2, 1, 0)]).a === "demonstrated", "mastery: right at both levels, demonstrated");
    ok(state([q("a1", "a", 1, 0, 0)]).a === "review", "mastery: one miss, review next");
    ok(state([q("a1", "a", 1, 1, 1), q("a2", "a", 2, 1, 1), q("a3", "a", 1, 0, 0)]).a === "review", "mastery: the latest answer missed, review next");
    ok(state([q("a1", "a", 1, 1, 1), q("a2", "a", 2, 1, 1), q("a3", "a", 1, 0, 0), { q: "a3", topic: "a", c: 1, t: now }]).a === "developing", "mastery: a miss put right takes the topic out of review");
    ok(state([q("a1", "a", 1, 1, 90), q("a2", "a", 2, 1, 90)]).a === "developing", "mastery: right long ago, developing again");
    const r = topicState(content.topics[0], [{ kind: "question", level: 1, right: true, t: now - 90 * DAY }, { kind: "question", level: 2, right: true, t: now - 90 * DAY }], content, now);
    ok(r.notes.some((n) => /a while ago/.test(n)), "mastery: says when it is only the age");
    ok(Math.abs(weight(now - 21 * DAY, now) - 0.5) < 1e-9 && weight(now - 400 * DAY, now) === 0.35 && weight(0, now) === 0.35, "mastery: the weight halves in 21 days, never below 0.35");
    const imp = topicState(content.topics[0], [{ kind: "question", level: 1, right: false, t: now - 3 }, { kind: "question", level: 1, right: true, t: now - 2 }, { kind: "question", level: 2, right: true, t: now - 1 }], content, now);
    ok(imp.notes.some((n) => /improving/.test(n)), "mastery: improving after a miss");
    // practice problems: only those mapped to the topic, by family
    ok(state([{ p: "special", f: "rotation", r: 1, t: now }]).a === "developing" && state([{ p: "special", f: "shear", r: 1, t: now }]).a === "new", "mastery: practice counts for its family's topic only");
    // answers from before the log, dated by the topic's last answer
    const old = state([], { answered: { b1: 0 }, quiz: { b: { right: 0, wrong: 1, last: now } } });
    ok(old.b === "review", "mastery: answers recorded before the log still count");
    const m = masteryMap({ log: [q("b1", "b", 1, 0, 0), q("a1", "a", 1, 1, 0)], answered: {}, quiz: {}, practice: {} }, content, { now });
    ok(m.next.kind === "review" && m.next.row.topic.key === "b" && m.counts.review === 1 && m.counts.new === 1, "mastery: a topic to review comes first");
    const m2 = masteryMap({ log: [], answered: {}, quiz: {}, practice: {} }, content, { now, section: "s2" });
    ok(m2.next.kind === "start" && m2.next.row.topic.key === "c", "mastery: start in the section being read");
    // the whole book: the chapter being read comes first
    const book = {
        topics: [{ key: "p", section: "s1", chapter: 1 }, { key: "r", section: "s1", chapter: 1 }, { key: "x", section: "s7", chapter: 7 }, { key: "y", section: "s8", chapter: 7 }],
        quiz: [{ id: "p1", topic: "p", level: 1 }, { id: "r1", topic: "r", level: 1 }, { id: "x1", topic: "x", level: 1 }, { id: "y1", topic: "y", level: 1 }], explore: [],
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
    const strong = [q("y1", "y", 1, 1, 0), q("y1", "y", 1, 1, 0), q("y1", "y", 1, 1, 0)];
    const n5 = mm([q("r1", "r", 1, 1, 0), ...strong], { chapter: 7, section: "s8" });
    ok(n5.kind === "start" && n5.row.topic.key === "x", "mastery: then a topic of this chapter not started, before other chapters");
}

console.log(`engine: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
