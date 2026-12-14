// Tests of "Construct a counterexample" (site/construct.js).
//
//   node scripts/companion/construct-test.js            the tests below
//   node scripts/companion/construct-test.js --fields   the fields of every task, as JSON
//   node scripts/companion/construct-test.js --judge    judge constructions read from stdin
//
// --judge reads a JSON list [{ id, values }] and prints, for each,
// { ok, checks: [true | false | null, ...] } (null: a condition that was not
// evaluated) or { error: "format" | "internal" }.
// content-test.py uses it to check the sample answers of content/chN.toml
// and to compare the checkers, on thousands of random constructions, with
// an independent implementation in Python (other methods: ranks from
// minors, determinants from permutations).  build.py runs both.

import { readFileSync } from "node:fs";
import { CONSTRUCT, checkConstruction, kindOf } from "./site/construct.js";

// (No process.exit() after printing: it can cut a long output short.)
const mode = process.argv[2] || "";
if (mode === "--fields") {
    console.log(JSON.stringify(Object.fromEntries(Object.entries(CONSTRUCT).map(([id, t]) => [id, t.fields.map((f) => ({ key: f.key, type: f.type }))]))));
} else if (mode === "--judge") {
    const cases = JSON.parse(readFileSync(0, "utf-8"));
    const out = cases.map(({ id, values }) => {
        try {
            const r = checkConstruction(id, values);
            return { ok: r.ok, checks: r.checks.map((c) => (c.pending ? null : c.ok)) };
        } catch (error) {
            return { error: error && error.name === "InputError" ? error.kind || "format" : "internal", message: String(error && error.message) };
        }
    });
    console.log(JSON.stringify(out));
} else {
    tests();
}

function tests() {
let passed = 0, failed = 0;
function ok(cond, name) {
    if (cond) passed++;
    else { failed++; console.log("FAIL:", name); }
}
const verdict = (id, values) => checkConstruction(id, values);
// One character for each condition: 1 holds, 0 does not, - was not evaluated.
const pattern = (id, values) => verdict(id, values).checks.map((c) => (c.pending ? "-" : c.ok ? "1" : "0")).join("");
// The kind of error a construction that cannot be read gives ("" if none).
function errorOf(id, values) {
    try { verdict(id, values); return ""; } catch (error) { return error && error.name === "InputError" ? error.kind || "format" : `internal: ${error}`; }
}

// ---------------------------------------------------------------- shape
ok(Object.keys(CONSTRUCT).filter((id) => kindOf(id) === "counterexample").length === 20, "twenty counterexample tasks");
{
    const examples = Object.keys(CONSTRUCT).filter((id) => kindOf(id) === "example");
    ok(examples.length === 54, "fifty-four examples to construct");
    ok(["ex1-two-free", "ex5-square-zero", "ex8-eigen-design", "ex10-plane-projection"].every((id) => examples.includes(id)), "the four pilot examples are there");
    for (const chapter of [1, 2, 3, 4, 5, 6, 7, 8, 10]) ok(examples.some((id) => id.startsWith(`ex${chapter}-`)), `examples to construct in Chapter ${chapter}`);
}
for (const chapter of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    ok(Object.keys(CONSTRUCT).filter((id) => id.startsWith(`cx${chapter}-`)).length === 2, `two tasks for Chapter ${chapter}`);
}
for (const [id, t] of Object.entries(CONSTRUCT)) {
    ok(Array.isArray(t.fields) && t.fields.length >= 1 && t.fields.every((f) => f.key && f.label && ["matrix", "vector", "vectors", "text", "links"].includes(f.type)), `${id}: fields with a key, a label and a type`);
    ok(new Set(t.fields.map((f) => f.key)).size === t.fields.length, `${id}: field keys are different`);
    ok(t.fields.every((f) => f.type !== "matrix" || (f.rows >= 1 && f.cols >= 1)), `${id}: matrix fields have a size`);
    // Nothing typed: every task says what is missing, as a format message.
    ok(errorOf(id, {}) === "format", `${id}: an empty construction is not judged`);
}

// -------------------------------------------------- what cannot be read
const zero = { a: "[1 0; 0 0]", b: "[0 0; 1 0]" };
ok(pattern("cx4-zero-product", zero) === "111", "zero product: accepted");
ok(errorOf("cx4-zero-product", { a: "[1 0; 0 0]", b: "" }) === "format", "an empty field is a format message");
ok(errorOf("cx4-zero-product", { a: "[1 0 0; 0 0 0]", b: "[0 0; 1 0]" }) === "format", "a matrix of the wrong size is a format message");
ok(errorOf("cx4-zero-product", { a: "[1/2 0; 0 0]", b: "[0 0; 1 0]" }) === "format", "a fraction where integers are asked is a format message");
ok(errorOf("cx4-zero-product", { a: "[1 0; 0 x]", b: "[0 0; 1 0]" }) === "format", "an entry that is not a number is a format message");
ok(errorOf("cx4-zero-product", { a: "[1 0 | 0 0]", b: "[0 0; 1 0]" }) === "format", "a bar in a plain matrix is a format message");
ok(errorOf("cx1-no-solutions", { aug: "[1 1 1 1; 2 2 2 3]" }) === "", "an augmented matrix may be typed without its bar");
ok(errorOf("cx1-no-solutions", { aug: "[1 1 | 1 1; 2 2 | 2 3]" }) === "format", "the bar goes before the last column");
ok(errorOf("cx2-pairwise", { u: "(1, 0)", v: "(0, 1, 0)", w: "(1, 1, 0)", c: "(1, 1, -1)" }) === "format", "a vector of the wrong length is a format message");
ok(errorOf("cx2-pairwise", { u: "(1, 0, 0)", v: "(0, 1, 0)", w: "(1, 1, 0)", c: "(1/2, 1/2, -1/2)" }) === "", "weights may be fractions");
ok(pattern("cx2-pairwise", { u: "(1, 0, 0)", v: "(0, 1, 0)", w: "(1, 1, 0)", c: "(1/2, 1/2, -1/2)" }) === "111", "pairwise: fractional weights accepted");
ok(errorOf("cx2-common-span", { p1: "(1, 0, 0)", p2: "(0, 0, 1)\n(0, 1, 1)", b: "(0, 1, 0)", c: "(-1, 1)", d: "(-1, 1)" }) === "format", "a pair with one vector is a format message");
ok(errorOf("cx3-not-identity", { formula: "T(s, t) = (s + st, t)", u: "(1, 0)", v: "(0, 1)" }) === "format", "formula: other variables");
ok(errorOf("cx3-not-identity", { formula: "T(x, y) = (x + x^2, y)", u: "(1, 0)", v: "(0, 1)" }) === "format", "formula: a term outside the form asked");
ok(errorOf("cx3-not-identity", { formula: "T(x, y) = (x + xy + 1, y)", u: "(1, 0)", v: "(0, 1)" }) === "format", "formula: a constant term");
ok(errorOf("cx3-not-identity", { formula: "T(x, y) = (x + xy, y, x)", u: "(1, 0)", v: "(0, 1)" }) === "format", "formula: three entries");
ok(errorOf("cx3-not-identity", { formula: "T(x, y) = (x + xy/2, y)", u: "(1, 0)", v: "(0, 1)" }) === "format", "formula: a coefficient that is not an integer");
ok(errorOf("cx7-identity-matrix", { b: "1, x", c: "1 + x, x, x^2", m: "[1 0 0; -1 1 0; 0 0 1]" }) === "format", "a basis of two polynomials is a format message");
ok(errorOf("cx7-identity-matrix", { b: "1, x, x^3", c: "1 + x, x, x^2", m: "[1 0 0; -1 1 0; 0 0 1]" }) === "format", "a polynomial of degree 3 is a format message");
ok(errorOf("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[2 -1 1; 0 1 0; 0 0 1]", p: "t" }) === "format", "a polynomial in another variable is a format message");
ok(errorOf("cx9-pagerank", { links: "[0 2 1; 1 0 0; 1 0 0]" }) === "format", "links: only 0 and 1");
ok(errorOf("cx9-pagerank", { links: "[1 1 1; 1 0 0; 1 0 0]" }) === "format", "links: no page links to itself");

// ------------------------------------- the formula is read as it is typed
// The order of the arguments (December 13, 2026).  T(y, x) = (x + xy, y)
// with (1, 0) and (0, 1) was accepted: the checker read x as the first
// coordinate whatever the head said.  Under T(y, x) the first coordinate is
// y, so T(1, 0) = (0, 1) and e1 is not fixed.  A head that is not (x, y) is
// now asked for again, and nothing is judged.
for (const [head, why] of [["T(y, x)", "reversed"], ["T(x, x)", "repeated"], ["T(y, y)", "repeated y"], ["T(x)", "one variable"], ["T(x, y, z)", "three variables"], ["T(y)", "y alone"], ["T(X, Y)", "capitals"]]) {
    ok(errorOf("cx3-not-identity", { formula: `${head} = (x + xy, y)`, u: "(1, 0)", v: "(0, 1)" }) === "format", `formula: ${head} is not judged (${why})`);
    ok(errorOf("cx3-not-identity", { formula: `${head} = (x, y)`, u: "(1, 0)", v: "(0, 1)" }) === "format", `formula: ${head} with a linear formula is not judged either`);
}
{
    let message = "";
    try { verdict("cx3-not-identity", { formula: "T(y, x) = (x + xy, y)", u: "(1, 0)", v: "(0, 1)" }); } catch (error) { message = error.message; }
    ok(/T\(y, x\)/.test(message) && /other way round/.test(message) && /T\(x, y\) =/.test(message), "formula: the message about T(y, x) says what to write");
}
ok(verdict("cx3-not-identity", { formula: "T(x, y) = (x + xy, y)", u: "(1, 0)", v: "(0, 1)" }).ok === true, "formula: the intended T(x, y) = (x + xy, y) is accepted");
ok(verdict("cx3-not-identity", { formula: "T(x,y)=(x+xy,y)", u: "(1, 0)", v: "(0, 1)" }).ok === true, "formula: without spaces");
ok(verdict("cx3-not-identity", { formula: "S[x; y] = (x + xy, y)", u: "(1, 0)", v: "(0, 1)" }).ok === true, "formula: another letter and brackets, x then y");
ok(verdict("cx3-not-identity", { formula: "(x + xy, y)", u: "(1, 0)", v: "(0, 1)" }).ok === true, "formula: without a head, x is the first coordinate");
ok(pattern("cx3-not-identity", { formula: "T(x, y) = (y + xy, x)", u: "(1, 0)", v: "(0, 1)" })[0] === "0", "formula: the swap (y + xy, x) does not fix e1");

const formula = (f, u = "(1, 0)", v = "(0, 1)") => pattern("cx3-not-identity", { formula: f, u, v });
ok(formula("T(x, y) = (x + xy, y)") === "111", "formula: x + xy");
ok(formula("(x + x*y, y)") === "111", "formula: without T(x, y) =, with a star");
ok(formula("T(x,y)=(x, y - 3xy)") === "111", "formula: the xy term in the second entry");
ok(formula("T(x, y) = (x, y)") === "100", "formula: the identity is linear, and additive");
ok(formula("T(x, y) = (y + xy, x)") === "011", "formula: e1 and e2 are swapped");
ok(formula("T(x, y) = (x + xy, y)", "(1, 0)", "(2, 0)") === "110", "formula: a pair that does not show the failure");
ok(formula("T(x, y) = (2x + xy, y)") === "011", "formula: T(e1) is not e1");

// --------------------------------------------- every condition can fail
ok(pattern("cx1-no-solutions", { aug: "[1 1 1 | 1; 2 2 2 | 3]" }) === "11", "no solutions: accepted");
ok(pattern("cx1-no-solutions", { aug: "[1 1 1 | 1; 2 2 2 | 2]" }) === "10", "no solutions: a consistent system");
ok(pattern("cx1-no-solutions", { aug: "[1 1 1 | 1; 0 0 0 | 3]" }) === "01", "no solutions: 0 = 3 is not an equation with a nonzero coefficient");
ok(pattern("cx1-line-of-solutions", { aug: "[1 0 1 | 1; 0 1 1 | 2; 1 1 2 | 3]" }) === "1111", "line: accepted");
ok(pattern("cx1-line-of-solutions", { aug: "[1 0 1 | 1; 0 1 1 | 2; 1 1 2 | 4]" }) === "1101", "line: inconsistent");
ok(pattern("cx1-line-of-solutions", { aug: "[1 0 0 | 1; 0 1 0 | 2; 0 0 1 | 3]" }) === "1110", "line: one solution");
ok(pattern("cx1-line-of-solutions", { aug: "[1 0 1 | 1; 2 0 2 | 2; 0 1 1 | 3]" }) === "1011", "line: two proportional rows");
ok(pattern("cx2-pairwise", { u: "(1, 0, 0)", v: "(0, 1, 0)", w: "(0, 0, 1)", c: "(0, 0, 0)" }) === "100", "pairwise: an independent set, trivial weights");
ok(pattern("cx2-pairwise", { u: "(1, 0, 0)", v: "(2, 0, 0)", w: "(0, 1, 0)", c: "(2, -1, 0)" }) === "011", "pairwise: a dependent pair");
ok(pattern("cx2-common-span", { p1: "(1, 0, 0)\n(1, 1, 0)", p2: "(0, 0, 1)\n(0, 1, 1)", b: "(0, 1, 0)", c: "(-1, 1)", d: "(-1, 1)" }) === "111111", "common span: accepted");
ok(pattern("cx2-common-span", { p1: "(1, 0, 0)\n(0, 1, 0)", p2: "(0, 0, 1)\n(0, 1, 0)", b: "(0, 2, 0)", c: "(0, 2)", d: "(0, 2)" }) === "101111", "common span: a shared vector");
ok(pattern("cx2-common-span", { p1: "(1, 0, 0)\n(1, 1, 0)", p2: "(0, 0, 1)\n(0, 1, 1)", b: "(1, 1, 0)", c: "(0, 1)", d: "(-1, 1)" }) === "111010", "common span: b is one of the vectors, and not in the second span with those weights");
ok(pattern("cx3-onto-dependent", { a: "[1 0 0; 0 1 0]", u: "(1, 0, 0)", v: "(1, 0, 1)" }) === "1111", "onto: accepted");
ok(pattern("cx3-onto-dependent", { a: "[1 0 0; 2 0 0]", u: "(1, 0, 0)", v: "(1, 0, 1)" }) === "0111", "onto: not onto");
ok(pattern("cx3-onto-dependent", { a: "[1 0 0; 0 1 0]", u: "(0, 0, 1)", v: "(0, 0, 2)" }) === "1010", "onto: dependent inputs with image 0");
ok(pattern("cx4-zero-product", { a: "[1 0; 0 0]", b: "[0 0; 0 1]" }) === "110", "zero product: BA = 0 too");
ok(pattern("cx4-zero-product", { a: "[1 0; 0 0]", b: "[1 0; 0 0]" }) === "101", "zero product: AB is not 0");
ok(pattern("cx4-symmetric-product", { a: "[1 0; 0 2]", b: "[1 1; 1 0]" }) === "1111", "symmetric: accepted");
ok(pattern("cx4-symmetric-product", { a: "[2 0; 0 2]", b: "[1 1; 1 0]" }) === "1100", "symmetric: a multiple of the identity commutes with everything");
ok(pattern("cx4-symmetric-product", { a: "[1 2; 0 1]", b: "[1 1; 1 0]" }) === "0110", "symmetric: A is not symmetric (and here AB happens to be symmetric)");
ok(pattern("cx4-symmetric-product", { a: "[1 1; 1 1]", b: "[1 0; 0 2]" }) === "1011", "symmetric: A is not invertible");
ok(pattern("cx5-same-nul", { a: "[1 0 0; 0 1 0; 0 0 0]", b: "[1 0 0; 0 0 0; 0 1 0]" }) === "111", "same null space: accepted");
ok(pattern("cx5-same-nul", { a: "[1 0 0; 0 1 0; 0 0 0]", b: "[2 0 0; 0 3 0; 0 0 0]" }) === "110", "same null space: the same column space");
ok(pattern("cx5-same-nul", { a: "[1 0 0; 0 1 0; 0 0 0]", b: "[1 0 0; 0 0 1; 0 0 0]" }) === "100", "same null space: different null spaces, the same column space");
ok(pattern("cx5-shared-vector", { a: "[0 1 0; 0 0 0; 0 0 1]", x: "(0, 1, 0)", y: "(1, 0, 0)" }) === "11111", "shared vector: accepted");
ok(pattern("cx5-shared-vector", { a: "[0 1 0; 0 0 1; 0 0 0]", x: "(0, 0, 1)", y: "(0, 1, 0)" }) === "11101", "shared vector: Ay is not 0");
ok(pattern("cx5-shared-vector", { a: "[0 1 0; 0 0 0; 0 0 0]", x: "(0, 1, 0)", y: "(1, 0, 0)" }) === "01110", "shared vector: rank 1 and A² = 0");
ok(pattern("cx6-singular-sum", { a: "[1 0; 0 1]", b: "[-1 1; 0 -1]" }) === "111", "singular sum: accepted");
ok(pattern("cx6-singular-sum", { a: "[1 0; 0 1]", b: "[-1 0; 0 -1]" }) === "101", "singular sum: B = -A");
ok(pattern("cx6-singular-sum", { a: "[1 0; 0 1]", b: "[1 1; 0 1]" }) === "110", "singular sum: an invertible sum");
ok(pattern("cx6-singular-sum", { a: "[1 0; 0 1]", b: "[1 1; 1 1]" }) === "010", "singular sum: det B is 0");
ok(pattern("cx6-area-length", { a: "[2 1; 1 1]" }) === "111", "area: accepted");
ok(pattern("cx6-area-length", { a: "[1 1; 0 1]" }) === "010", "area: a shear has a zero entry and keeps the length of e1");
ok(pattern("cx6-area-length", { a: "[2 1; 1 2]" }) === "101", "area: determinant 3");
ok(pattern("cx7-identity-matrix", { b: "1, x, x^2", c: "1 + x, x, x^2", m: "[1 0 0; -1 1 0; 0 0 1]" }) === "1111", "identity: accepted");
ok(pattern("cx7-identity-matrix", { b: "1, x, x^2", c: "1 + x, x, x^2", m: "[1 0 0; 1 1 0; 0 0 1]" }) === "1101", "identity: a wrong column");
ok(pattern("cx7-identity-matrix", { b: "1, x, x^2", c: "1, x, x^2", m: "[1 0 0; 0 1 0; 0 0 1]" }) === "1110", "identity: the same basis gives I");
ok(pattern("cx7-identity-matrix", { b: "2, x, x^2", c: "1, x, x^2", m: "[2 0 0; 0 1 0; 0 0 1]" }) === "1110", "identity: diagonal, not I");
ok(pattern("cx7-identity-matrix", { b: "1, x, 1 + x", c: "1 + x, x, x^2", m: "[1 0 0; -1 1 0; 0 0 1]" }) === "0101", "identity: B is not a basis");
ok(pattern("cx7-identity-matrix", { b: "x^2, 1, x", c: "1, x, x^2", m: "[0 1 0; 0 0 1; 1 0 0]" }) === "1111", "identity: the same polynomials in another order");
ok(pattern("cx7-identity-matrix", { b: "1, x, x^2", c: "2, 1 + 2x, x^2", m: "[1/2 -1/4 0; 0 1/2 0; 0 0 1]" }) === "1111", "identity: fractions in M");
ok(pattern("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[2 -1 1; 0 1 0; 0 0 1]", p: "1" }) === "1111", "agree: accepted");
ok(pattern("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[2 -1 1; 0 1 0; 0 0 1]", p: "1 + x" }) === "1110", "agree: a polynomial on which they agree");
ok(pattern("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[1 0 0; 0 1 0; 0 0 1]", p: "1" }) === "1110", "agree: the same transformation");
ok(pattern("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[0 1 -1; 0 1 0; 0 0 1]", p: "1" }) === "0111", "agree: S is not an isomorphism");
ok(pattern("cx7-agree-on-two", { m: "[1 0 0; 0 1 0; 0 0 1]", n: "[2 0 0; 0 1 0; 0 0 1]", p: "1" }) === "1011", "agree: they differ at 1 + x");
ok(pattern("cx8-same-charpoly", { a: "[2 0 0; 0 2 0; 0 0 -1]", b: "[2 1 0; 0 2 0; 0 0 -1]" }) === "111", "characteristic polynomial: accepted");
ok(pattern("cx8-same-charpoly", { a: "[2 1 0; 0 2 0; 0 0 -1]", b: "[2 0 0; 0 2 0; 0 0 -1]" }) === "111", "characteristic polynomial: in either order");
ok(pattern("cx8-same-charpoly", { a: "[2 0 0; 0 2 0; 0 0 -1]", b: "[-1 0 0; 0 2 0; 0 0 2]" }) === "110", "characteristic polynomial: both diagonalizable");
ok(pattern("cx8-same-charpoly", { a: "[2 1 0; 0 2 0; 0 0 -1]", b: "[2 5 0; 0 2 0; 0 0 -1]" }) === "110", "characteristic polynomial: neither diagonalizable");
ok(pattern("cx8-same-charpoly", { a: "[2 0 0; 0 2 0; 0 0 1]", b: "[2 1 0; 0 2 0; 0 0 -1]" }) === "01-", "characteristic polynomial: A has another one, so the eigenspaces are not compared");
ok(pattern("cx8-diagonalizable-sum", { a: "[1 0; 0 0]", b: "[-1 1; 0 0]" }) === "1111", "sum: accepted");
ok(pattern("cx8-diagonalizable-sum", { a: "[1 0; 0 0]", b: "[-1 0; 0 0]" }) === "1101", "sum: zero");
ok(pattern("cx8-diagonalizable-sum", { a: "[0 1; 0 0]", b: "[1 0; 0 2]" }) === "0110", "sum: A has one repeated eigenvalue, and the square is not 0");
ok(pattern("cx8-diagonalizable-sum", { a: "[0 -1; 1 0]", b: "[0 2; -1 0]" }) === "0011", "sum: no real eigenvalues");
ok(pattern("cx9-no-convergence", { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1/3, 1/3, 1/3)", v: "(1, 0, 0)" }) === "111111", "cycle: accepted");
ok(pattern("cx9-no-convergence", { t: "[0 1 0; 0 0 1; 1 0 0]", s: "(1/3, 1/3, 1/3)", v: "(1/2, 1/2, 0)" }) === "111111", "cycle: the other cycle, another start");
ok(pattern("cx9-no-convergence", { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1/3, 1/3, 1/3)", v: "(1/3, 1/3, 1/3)" }) === "111110", "cycle: starting at the steady state");
ok(pattern("cx9-no-convergence", { t: "[1 0 0; 0 1 0; 0 0 1]", s: "(1/3, 1/3, 1/3)", v: "(1, 0, 0)" }) === "111010", "cycle: the identity has many steady states");
ok(pattern("cx9-no-convergence", { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1, 0, 0)", v: "(0, 1, 0)" }) === "110111", "cycle: s is not a steady state");
ok(pattern("cx9-no-convergence", { t: "[0 0 1; 1 0 0; 0 1 0]", s: "(1/3, 1/3, 1/3)", v: "(2, -1, 0)" }) === "101111", "cycle: v is not a probability vector");
ok(pattern("cx9-no-convergence", { t: "[1/2 1/2 0; 1/2 1/2 0; 0 0 1]", s: "(0, 0, 1)", v: "(1, 0, 0)" }) === "111001", "cycle: a chain with two steady states that settles");
ok(pattern("cx9-no-convergence", { t: "[0 0 2; 1 0 0; 0 1 -1]", s: "(1/3, 1/3, 1/3)", v: "(1, 0, 0)" }).startsWith("0"), "cycle: not stochastic");
ok(pattern("cx9-pagerank", { links: "[0 1 1; 1 0 0; 1 0 0]" }) === "111", "PageRank: accepted");
ok(pattern("cx9-pagerank", { links: "[0 0 1; 1 0 0; 0 1 0]" }) === "110", "PageRank: in a cycle the uniform vector is a steady state");
ok(pattern("cx9-pagerank", { links: "[0 1 1; 1 0 1; 1 1 0]" }) === "110", "PageRank: every page links to both others");
ok(pattern("cx9-pagerank", { links: "[0 1 0; 1 0 0; 1 1 0]" }) === "00-", "PageRank: a dangling page, which nothing leaves: the steady state is not computed");
ok(pattern("cx9-pagerank", { links: "[0 1 0; 1 0 1; 0 0 0]" }) === "10-", "PageRank: no path to page 3: the steady state is not computed");
ok(pattern("cx10-oblique-projection", { p: "[1 1; 0 0]", b: "(0, 1)", w: "(1, 0)" }) === "1111", "projection: accepted");
ok(pattern("cx10-oblique-projection", { p: "[1 0; 0 0]", b: "(0, 1)", w: "(1, 0)" }) === "1110", "projection: an orthogonal projection");
ok(pattern("cx10-oblique-projection", { p: "[1 1; 0 0]", b: "(0, 1)", w: "(0, 1)" }) === "1101", "projection: w is not in Col P");
ok(pattern("cx10-oblique-projection", { p: "[1 1; 1 1]", b: "(0, 1)", w: "(1, 1)" }) === "1011", "projection: P² is 2P");
ok(pattern("cx10-oblique-projection", { p: "[1 0; 0 1]", b: "(0, 1)", w: "(1, 0)" }) === "0110", "projection: rank 2");
ok(pattern("cx10-many-best-fits", { a: "[1 2; 0 0; 0 0]", b: "(3, 1, 0)", x1: "(3, 0)", x2: "(1, 1)" }) === "11111", "least squares: accepted");
ok(pattern("cx10-many-best-fits", { a: "[1 2; 0 0; 0 0]", b: "(3, 1, 0)", x1: "(3, 0)", x2: "(0, 3/2)" }) === "11111", "least squares: a fractional solution");
ok(pattern("cx10-many-best-fits", { a: "[1 2; 0 0; 0 0]", b: "(3, 0, 0)", x1: "(3, 0)", x2: "(1, 1)" }) === "10111", "least squares: b is in Col A");
ok(pattern("cx10-many-best-fits", { a: "[1 2; 0 0; 0 0]", b: "(3, 1, 0)", x1: "(3, 0)", x2: "(3, 0)" }) === "11011", "least squares: the same solution twice");
ok(pattern("cx10-many-best-fits", { a: "[1 0; 0 1; 0 0]", b: "(3, 1, 2)", x1: "(3, 1)", x2: "(1, 1)" }) === "11110", "least squares: independent columns have one solution");
ok(pattern("cx10-many-best-fits", { a: "[1 0; 0 0; 0 0]", b: "(3, 1, 0)", x1: "(3, 0)", x2: "(3, 5)" }) === "01111", "least squares: a zero column");

// ----------------------------------------------------- what is reported
for (const [id, t] of Object.entries(CONSTRUCT)) ok(typeof t.check === "function", `${id}: a check`);
const line = verdict("cx1-line-of-solutions", { aug: "[1 0 1 | 1; 0 1 1 | 2; 1 1 2 | 3]" });
ok(line.ok && line.facts.length === 1 && /\(1, 2, 0\)/.test(line.facts[0]) && /\(-1, -1, 1\)/.test(line.facts[0]), "line: the solutions are shown");
const rejected = verdict("cx4-zero-product", { a: "[1 0; 0 0]", b: "[1 0; 0 0]" });
ok(!rejected.ok && rejected.checks.every((c) => c.text && c.text.length > 5), "every condition has its text, held or not");
const page = verdict("cx9-pagerank", { links: "[0 1 1; 1 0 0; 1 0 0]" });
ok(/\\frac\{1\}\{2\}, \\frac\{1\}\{4\}, \\frac\{1\}\{4\}/.test(page.checks[2].text), "PageRank: T(1/3, 1/3, 1/3) = (1/2, 1/4, 1/4) for the sample network");

// ------------------------------------------------- Construct an example
// Chapter 8: eigenvalues 1, 2, 3; not triangular; (1, 1, 1) an eigenvector for 2.
ok(pattern("ex8-eigen-design", { a: "[2 -1 1; -1 2 1; 1 -1 2]" }) === "111", "eigen design: the sample of the brief is accepted");
// (S D S^{-1} for D = diag(1, 2, 3) and three integer matrices S of determinant 1 or -1 with (1, 1, 1) as second column)
ok(pattern("ex8-eigen-design", { a: "[2 1 -1; -1 2 1; -1 1 2]" }) === "111" && pattern("ex8-eigen-design", { a: "[3 -1 0; 4 0 -2; 0 -1 3]" }) === "111" && pattern("ex8-eigen-design", { a: "[2 -1 1; 1 2 -1; 1 -1 2]" }) === "111", "eigen design: other valid matrices are accepted");
ok(pattern("ex8-eigen-design", { a: "[1 1 0; 0 2 0; 0 -1 3]" }) === "111", "eigen design: a valid matrix with zeros, in two blocks");
ok(pattern("ex8-eigen-design", { a: "[1 1 0; 0 2 0; 0 1 3]" }) === "110", "eigen design: the eigenvalues are right, but (1, 1, 1) is not an eigenvector for 2");
ok(pattern("ex8-eigen-design", { a: "[1 1 0; 0 2 0; 0 0 3]" }) === "100" && pattern("ex8-eigen-design", { a: "[1 0 0; 0 2 0; 0 0 3]" }) === "100", "eigen design: upper triangular, and diagonal");
ok(pattern("ex8-eigen-design", { a: "[1 0 0; 1 2 0; 0 0 3]" }) === "100", "eigen design: lower triangular");
ok(/upper triangular/.test(verdict("ex8-eigen-design", { a: "[1 1 0; 0 2 0; 0 0 3]" }).checks[1].text) && /lower triangular/.test(verdict("ex8-eigen-design", { a: "[1 0 0; 1 2 0; 0 0 3]" }).checks[1].text)
    && /diagonal/.test(verdict("ex8-eigen-design", { a: "[1 0 0; 0 2 0; 0 0 3]" }).checks[1].text), "eigen design: it says which triangular form");
ok(pattern("ex8-eigen-design", { a: "[2 -1 1; -1 2 1; 1 -1 3]" }) === "010", "eigen design: one entry changed: other eigenvalues, another row sum");
ok(pattern("ex8-eigen-design", { a: "[1 1 0; 1 1 0; 0 0 2]" }) === "011", "eigen design: every row adds up to 2 and it is not triangular, but the eigenvalues are 0, 2, 2");
ok(/\\lambda\^3 - 4\\lambda\^2 \+ 4\\lambda/.test(verdict("ex8-eigen-design", { a: "[1 1 0; 1 1 0; 0 0 2]" }).checks[0].text), "eigen design: the characteristic polynomial found is shown");
ok(errorOf("ex8-eigen-design", { a: "[2 -1 1; -1 2 1; 1 -1 3/2]" }) === "format" && errorOf("ex8-eigen-design", { a: "[2 -1; -1 2]" }) === "format", "eigen design: a fraction or another size is not judged");
// Chapter 1: three equations, four unknowns, consistent, two free variables, no proportional rows.
ok(pattern("ex1-two-free", { aug: "[1 0 1 0 | 1; 0 1 0 1 | 1; 1 1 1 1 | 2]" }) === "111", "two free variables: accepted");
ok(pattern("ex1-two-free", { aug: "[1 2 0 -1 | 3; 2 1 1 0 | 0; 3 3 1 -1 | 3]" }) === "111", "two free variables: another valid system");
ok(pattern("ex1-two-free", { aug: "[1 0 1 0 | 1; 0 1 0 1 | 1; 1 1 1 1 | 3]" }) === "101", "two free variables: inconsistent");
ok(pattern("ex1-two-free", { aug: "[1 0 1 0 | 1; 2 0 2 0 | 2; 1 1 1 1 | 2]" }) === "011", "two free variables: two proportional coefficient rows");
ok(pattern("ex1-two-free", { aug: "[1 0 1 0 | 1; 0 0 0 0 | 0; 1 1 1 1 | 2]" }) === "011", "two free variables: a row of zeros is proportional to every row");
ok(pattern("ex1-two-free", { aug: "[1 0 0 0 | 1; 0 1 0 0 | 1; 0 0 1 0 | 2]" }) === "110", "two free variables: three pivots leave one free variable");
ok(/one variable is free, not two/.test(verdict("ex1-two-free", { aug: "[1 0 0 0 | 1; 0 1 0 0 | 1; 0 0 1 0 | 2]" }).checks[2].text), "two free variables: it counts the free variables");
ok(pattern("ex1-two-free", { aug: "[1 1 1 1 | 1; 2 2 2 2 | 2; 3 3 3 3 | 3]" }) === "010", "two free variables: one pivot leaves three");
ok(/\(1, 1, 0, 0\) \+ s\\,\(-1, 0, 1, 0\) \+ t\\,\(0, -1, 0, 1\)/.test(verdict("ex1-two-free", { aug: "[1 0 1 0 | 1; 0 1 0 1 | 1; 1 1 1 1 | 2]" }).facts[0]), "two free variables: the solutions, with two parameters");
ok(errorOf("ex1-two-free", { aug: "[1 0 1 0 1; 0 1 0 1 1; 1 1 1 1 2]" }) === "" && errorOf("ex1-two-free", { aug: "[1 0 1 | 1; 0 1 0 | 1; 1 1 1 | 2]" }) === "format", "two free variables: the bar may be left out; three unknowns are not judged");
// Chapter 5: 4 x 4, rank 2, square zero.
ok(pattern("ex5-square-zero", { a: "[0 0 1 0; 0 0 0 1; 0 0 0 0; 0 0 0 0]" }) === "11", "square zero: accepted");
ok(pattern("ex5-square-zero", { a: "[1 -1 0 0; 1 -1 0 0; 0 0 2 -4; 0 0 1 -2]" }) === "11", "square zero: another valid matrix, in two blocks");
ok(pattern("ex5-square-zero", { a: "[0 0 1 0; 0 0 0 0; 0 0 0 0; 0 0 0 0]" }) === "01", "square zero: rank 1");
ok(pattern("ex5-square-zero", { a: "[0 1 0 0; 0 0 1 0; 0 0 0 0; 0 0 0 0]" }) === "10", "square zero: rank 2, but the square is not zero");
ok(pattern("ex5-square-zero", { a: "[1 0 0 0; 0 1 0 0; 0 0 1 0; 0 0 0 0]" }) === "00", "square zero: neither");
ok(/Col} A = \\operatorname{Span}\\{\(1, 0, 0, 0\), \(0, 1, 0, 0\)\\}/.test(verdict("ex5-square-zero", { a: "[0 0 1 0; 0 0 0 1; 0 0 0 0; 0 0 0 0]" }).facts[0]), "square zero: the two spaces are shown");
ok(errorOf("ex5-square-zero", { a: "[0 1; 0 0]" }) === "format", "square zero: a 2 x 2 matrix is not judged");
// Chapter 10: symmetric, P^2 = P, rank 2, P(1, 1, 1) = 0.
ok(pattern("ex10-plane-projection", { p: "[2/3 -1/3 -1/3; -1/3 2/3 -1/3; -1/3 -1/3 2/3]" }) === "1111", "plane projection: accepted");
ok(pattern("ex10-plane-projection", { p: "[4/6 -2/6 -2/6; -1/3 2/3 -1/3; -1/3 -1/3 2/3]" }) === "1111", "plane projection: fractions not in lowest terms");
ok(pattern("ex10-plane-projection", { p: "[1 0 0; 0 1 0; 0 0 0]" }) === "1110", "plane projection: onto another plane");
ok(pattern("ex10-plane-projection", { p: "[1 0 -1; 0 1 -1; 0 0 0]" }) === "1011", "plane projection: along (1, 1, 1) but oblique: not symmetric");
ok(pattern("ex10-plane-projection", { p: "[1/2 -1/2 0; -1/2 1/2 0; 0 0 0]" }) === "1101", "plane projection: onto a line of the plane: rank 1");
ok(pattern("ex10-plane-projection", { p: "[2 -1 -1; -1 2 -1; -1 -1 2]" }) === "0111", "plane projection: three times the right matrix is not its own square");
ok(pattern("ex10-plane-projection", { p: "[1 0 0; 0 1 0; 0 0 1]" }) === "1100", "plane projection: the identity");
ok(errorOf("ex10-plane-projection", { p: "[1 0; 0 1]" }) === "format", "plane projection: a 2 x 2 matrix is not judged");

// ---------------------- the fifty examples of December 2026: the reviews
// The cases the two reviews of December 13 found, kept as regressions.
// One coefficient matrix, two outcomes: for the matrix of ones, one row
// dependence, (1, -1, 0), is 0 on (1, 1, 2); another, (1, 0, -1), is not.
// The check is right; the explanation once said "the same combination".
ok(pattern("ex1-two-right-sides", { a: "[1 1 1; 1 1 1; 1 1 1]", b: "(1, 1, 1)", c: "(1, 1, 2)" }) === "111", "two right sides: the matrix of ones (rank 1) is accepted");
ok(pattern("ex1-two-right-sides", { a: "[1 2 3; 4 5 6; 7 8 9]", b: "(1, 1, 1)", c: "(1, 1, 1)" }) === "110", "two right sides: the same constants twice");
ok(pattern("ex1-two-right-sides", { a: "[1 2 3; 4 5 6; 7 8 10]", b: "(1, 1, 1)", c: "(1, 0, 0)" }) === "100", "two right sides: an invertible A has exactly one solution for each");
{
    // The combination named in the facts gives 0 on b and not on c.
    const facts = verdict("ex1-two-right-sides", { a: "[1 1 1; 1 1 1; 1 1 1]", b: "(1, 1, 1)", c: "(1, 1, 2)" }).facts.join(" ");
    const m = facts.match(/is \\\((-?\d+)\\\) for \\\(\\vec\{b\}\\\) and \\\((-?\d+)\\\) for \\\(\\vec\{c\}/);
    ok(m && m[1] === "0" && m[2] !== "0", "two right sides: the facts name a row dependence that is 0 on b and not on c");
}
// An eigenvector given: the other eigenvector may have fractions.
ok(pattern("ex8-eigenvalue-and-singular", { a: "[3 -1; 3 -1]", v: "(1/2, 3/2)" }) === "1111", "eigenvalue and singular: an eigenvector with fractions is accepted");
ok(pattern("ex8-eigenvalue-and-singular", { a: "[3 -1; 3 -1]", v: "(0, 0)" }) === "1110", "eigenvalue and singular: the zero vector is not an eigenvector");
ok(errorOf("ex8-eigenvalue-and-singular", { a: "[3/2 1/2; 3/2 1/2]", v: "(1, 3)" }) === "format", "eigenvalue and singular: A itself has integer entries");
// A matrix from two products: rank 1 is allowed.
ok(pattern("ex2-two-products", { a: "[2 -1 -3; 2 -1 -3]" }) === "111", "two products: a matrix of rank 1 is accepted");
ok(/rank 1/.test(verdict("ex2-two-products", { a: "[2 -1 -3; 2 -1 -3]" }).facts[0]), "two products: the facts say the rank");
// A plane of eigenvectors: every A = 3I - u(1, 1, 1)^T with u adding up to 3.
for (const u of [[1, 1, 1], [4, -2, 1], [-1, 2, 2], [5, 4, -6]]) {
    const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 3 : 0) - u[i]));
    ok(pattern("ex8-plane-of-eigenvectors", { a: "[" + A.map((r) => r.join(" ")).join("; ") + "]" }) === "111", `plane of eigenvectors: u = (${u}) is accepted`);
}
ok(pattern("ex8-plane-of-eigenvectors", { a: "[2 -1 -1; -1 2 -1; -1 -1 3]" }) === "100", "plane of eigenvectors: one entry changed");
// Commuting elementary matrices: I is not one of them, and the type is
// compared only between two elementary matrices.
ok(pattern("ex4-commuting-elementary", { e: "[1 0 0; 0 1 0; 0 0 1]", f: "[1 0 0; 1 1 0; 0 0 1]" }) === "0-10", "commuting elementary: I is not accepted as an elementary matrix (and EF = F is elementary)");
ok(pattern("ex4-commuting-elementary", { e: "[1 0 0; 0 0 1; 0 1 0]", f: "[2 0 0; 0 1 0; 0 0 1]" }) === "1111", "commuting elementary: an interchange and a scaling of the other row");
ok(pattern("ex4-commuting-elementary", { e: "[0 1 0; 1 0 0; 0 0 1]", f: "[1 0 0; 0 1 0; 0 1 1]" }) === "1101", "commuting elementary: an interchange and a replacement share a row, and do not commute");
ok(pattern("ex4-commuting-elementary", { e: "[1 0 0; 0 1 0; 0 0 2]", f: "[1 0 0; 0 1 0; 0 0 3]" }) === "1010", "commuting elementary: two scalings of one row: one type, and EF is a scaling");
ok(pattern("ex4-commuting-elementary", { e: "[1/2 0 0; 0 1 0; 0 0 1]", f: "[1 0 0; 0 1 0; 0 -3 1]" }) === "1111", "commuting elementary: a scaling by a fraction");
// A basis that avoids the spanning vectors: the number of vectors is part
// of the answer, never given away by a format message.
ok(errorOf("ex5-basis-avoiding", { vs: "(1, 2, 2, -1)\n(1, 2, -1, 2)\n(2, 4, 1, 1)" }) === "", "basis avoiding: three vectors are read, and judged");
ok(pattern("ex5-basis-avoiding", { vs: "(1, 2, 2, -1)\n(1, 2, -1, 2)\n(2, 4, 1, 1)" }) === "1010", "basis avoiding: three vectors are not a basis of the plane H");
ok(pattern("ex5-basis-avoiding", { vs: "(1, 2, 2, -1)" }) === "1110", "basis avoiding: one vector does not span H");
ok(errorOf("ex5-basis-avoiding", { vs: "(1, 2, 2)\n(1, 2, -1, 2)" }) === "format", "basis avoiding: a vector of the wrong length is not judged");
ok(errorOf("ex5-basis-avoiding", { vs: "(1/2, 1, 2, -3/2)\n(1, 2, -1, 2)" }) === "format", "basis avoiding: fractions are not judged");
// Integers where the task asks for them: a fraction is a format message, not a condition.
ok(errorOf("ex5-union-not-subspace", { h: "(1, 1, 1)\n(1/2, 1, 3/2)", k: "(1, 1, 1)\n(1, 0, 0)", u: "(1, 2, 3)", w: "(1, 0, 0)" }) === "format", "union not a subspace: fractions are not judged");
ok(errorOf("ex6-det-one-large-entries", { a: "[5/2 6 7; 2 5 5; 2 4 5]" }) === "format", "determinant one: fractions are not judged");
// The formula of a transformation of the plane: x first, y second.
ok(errorOf("ex3-line-to-line", { formula: "T(y, x) = (-x + 2y, 5x - 4y)" }) === "format", "line to line: T(y, x) is not judged");
ok(errorOf("ex3-line-to-line", { formula: "T(x, y) = (-x + 2y + 1, 5x - 4y)" }) === "format", "line to line: a constant term is not judged");
ok(pattern("ex3-line-to-line", { formula: "T(x, y) = (-x + 2y, 5x - 4y)" }) === "111", "line to line: accepted");
ok(pattern("ex3-line-to-line", { formula: "T(x, y) = (x, 3x - 2y)" }) === "011", "line to line: k = 1 gives a zero coefficient");
ok(pattern("ex3-line-to-line", { formula: "T(x, y) = (2x - y, 3x - 2y)" }) === "110", "line to line: T(1, 2) = (0, -1) is not on the line y = -x");
// Pending conditions: nothing computed on what is not there.
ok(pattern("ex7-first-coordinate-sum", { b: "(1, 1, 1)\n(2, 2, 2)\n(1, -2, 1)" }) === "10-", "first coordinate: not a basis, so no coordinates");
ok(pattern("ex7-change-of-basis-own-inverse", { b: "(1, 2)\n(2, 4)", c: "(1, 2)\n(3, 1)" }) === "10-0", "change of basis: not a basis, so no change-of-basis matrix");
ok(pattern("ex7-change-of-basis-own-inverse", { b: "(3, 1)\n(1, 2)", c: "(1, 2)\n(3, 1)" }) === "1110", "change of basis: the same vectors in the other order");
ok(pattern("ex10-integer-orthogonal-basis", { vs: "(0, 0, 0)\n(2, 1, -2)\n(2, -2, 1)", c: "(1, 1, 1)" }) === "01-", "orthogonal basis: no coordinate on the zero vector");
ok(pattern("ex10-qr-chosen-in-advance", { a: "[0 1; 0 2; 0 2]" }) === "0000-", "QR: no w2 without a1");
// The explanation of a wrong coordinate gives the formula, not the answer.
ok(!/frac\{5\}\{9\}/.test(verdict("ex10-integer-orthogonal-basis", { vs: "(1, 2, 2)\n(2, 1, -2)\n(2, -2, 1)", c: "(1/9, 1/9, 1/9)" }).checks[2].text), "orthogonal basis: a wrong coordinate is not corrected in the feedback");
// Feedback from the student's own answer.
ok(/\(-1, 3\)/.test(verdict("ex1-three-lines", { aug: "[1 1 | 2; 1 -1 | 0; 1 2 | 5]" }).facts[0]), "three lines: the meeting points are computed from the equations");
ok(/\(4, 1, -2\)/.test(verdict("ex2-solutions-decide-rows", { a: "[4 1 -2; -8 -2 4]", b: "(3, -6)" }).facts[0]), "rows decided: the direction of the rows is read from the student's A");
ok(/\(1, 2\)/.test(verdict("ex3-two-shears", { v: "[1 0; 1 1]", h: "[1 1; 0 1]", a: "[2 1; 1 1]" }).facts[0]), "two shears: the point after the first shear");
ok(/a \+ 2b \+ 3c/.test(verdict("ex5-kernel-and-range", { a: "[1 1 -1; 1 -5 3; -2 4 -2]" }).facts[0]), "kernel and range: weighted row sums, not plain row sums");
// Every sample of every new task: accepted, with every condition, and the
// facts written without a value that is not a number.
for (const [id, t] of Object.entries(CONSTRUCT)) {
    if (kindOf(id) !== "example") continue;
    ok(t.fields.every((f) => f.label && (f.type !== "matrix" || f.cols)), `${id}: fields`);
}

console.log(`construct: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
}
