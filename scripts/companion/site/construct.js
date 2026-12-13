// Constructions (scripts/COMPANION.md), of two kinds.
//
// "Construct a counterexample": twenty false claims, two per chapter (ids
// cxN-...).  The student builds matrices and vectors that refute a claim.
//
// "Construct an example": the reverse of a calculation (ids exN-...; four
// pilot tasks).  The student designs an object that meets a list of true
// requirements: a matrix with given eigenvalues and a given eigenvector,
// instead of the eigenvalues of a given matrix.
//
// In both, the companion checks the construction exactly, with fractions,
// in this browser.  Every valid construction is accepted, not only the one
// the author had in mind: each task is a list of conditions, and a
// construction is accepted exactly when all of them hold.
//
// The wording of the claims, tasks and hints is in content/chN.toml
// ([[construct]], by the same id); what is here is what each task asks the
// student to type (`fields`) and its conditions (`check`).
//
//   check(values) -> { checks: [{ ok, text }], facts: [text] }
//
// `values` are the texts typed in the fields.  A text that cannot be read,
// a matrix of the wrong size, or a fraction where the task asks for whole
// numbers is an InputError: about the format, not the mathematics, and not
// counted as an attempt.  Tested by construct-test.js, and against an
// independent implementation (Python) by content-test.py.

import {
    Q, InputError, parseMatrix, parseVector, parseVectors, parseTransformation, declaredVariables, coefficientOf, monomialsOf,
    polynomialIn, polynomialsIn, rref, solve, mulMat, mulVec, det, transpose, texMatrix, shape,
} from "./engine.js";

const ZERO = Q.of(0), ONE = Q.of(1);
const rank = (A) => rref(A).rank;
const zeroV = (v) => v.every((x) => x.isZero());
const zeroM = (A) => A.every(zeroV);
const eqV = (u, v) => u.length === v.length && u.every((x, i) => x.eq(v[i]));
const eqM = (A, B) => A.length === B.length && A.every((r, i) => eqV(r, B[i]));
const col = (A, j) => A.map((r) => r[j]);
const fromCols = (vs) => vs[0].map((_, i) => vs.map((v) => v[i]));
const addM = (A, B) => A.map((r, i) => r.map((x, j) => x.add(B[i][j])));
const addV = (u, v) => u.map((x, i) => x.add(v[i]));
const subV = (u, v) => u.map((x, i) => x.sub(v[i]));
const dot = (u, v) => u.reduce((s, x, i) => s.add(x.mul(v[i])), ZERO);
const comb = (ws, vs) => vs[0].map((_, i) => vs.reduce((s, v, k) => s.add(ws[k].mul(v[i])), ZERO));
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
const shift = (A, c) => A.map((r, i) => r.map((x, j) => (i === j ? x.sub(c) : x)));   // A - cI
const positive = (x) => x.n > 0n;
const negative = (x) => x.n < 0n;

// How things are written in the feedback.
const tv = (v) => `(${v.map((x) => x.tex()).join(", ")})`;
const tm = (A) => texMatrix(A, -1);
// A polynomial from its coefficients [constant, t, t^2, ...].
function texPoly(c, t = "x", descending = false) {
    const terms = [];
    c.forEach((q, k) => {
        if (q.isZero()) return;
        const abs = negative(q) ? q.neg() : q;
        const power = k === 0 ? "" : k === 1 ? t : `${t}^${k}`;
        terms.push({ neg: negative(q), text: (k > 0 && abs.eq(ONE) ? "" : abs.tex()) + power });
    });
    if (descending) terms.reverse();
    return terms.map((term, i) => (i === 0 ? (term.neg ? "-" : "") : term.neg ? " - " : " + ") + term.text).join("") || "0";
}
const words = (xs) => (xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

const good = (text) => ({ ok: true, text });
const bad = (text) => ({ ok: false, text });
const cond = (ok, yes, no) => (ok ? good(yes) : bad(no));
// A condition that is not evaluated, because one it rests on does not hold
// (the PageRank of a network that is not one the task allows).  It is
// neither held nor failed: the companion says so, and computes nothing.
const notChecked = (text) => ({ ok: false, pending: true, text });

// ------------------------------------------------------- reading the fields

function whole(xs, name) {
    const x = xs.find((q) => q.d !== 1n);
    if (x) throw new InputError(`${name}: this task asks for integers, and ${x} is not one.`);
}
function filled(text, name) {
    if (!String(text || "").trim()) throw new InputError(`${name} is still empty.`);
}
function readMatrix(text, name, m, n, o = {}) {
    filled(text, name);
    const A = parseMatrix(text);
    const [r, c] = shape(A);
    if (r !== m || c !== n) throw new InputError(`${name} should have ${plural(m, "row")} and ${plural(n, "column")}; what you typed has ${plural(r, "row")} and ${plural(c, "column")}.`);
    if (A.bar > 0 && !o.bar) throw new InputError(`${name} is not an augmented matrix: leave out the bar |.`);
    if (A.bar > 0 && A.bar !== n - 1) throw new InputError(`${name}: the bar | goes before the last column.`);
    if (o.integer !== false) whole(A.flat(), name);
    return A.map((row) => row.slice());
}
function readVector(text, name, n, o = {}) {
    filled(text, name);
    const v = parseVector(text);
    if (v.length !== n) throw new InputError(`${name} should have ${plural(n, "entry", "entries")}; what you typed has ${v.length}.`);
    if (o.integer !== false) whole(v, name);
    return v;
}
function readVectors(text, name, count, n) {
    filled(text, name);
    const vs = parseVectors(text);
    if (vs.length !== count) throw new InputError(`${name} should be ${count} vectors, one per line; I read ${vs.length}.`);
    vs.forEach((v, k) => {
        if (v.length !== n) throw new InputError(`${name}: vector ${k + 1} should have ${plural(n, "entry", "entries")}; it has ${v.length}.`);
    });
    whole(vs.flat(), name);
    return vs;
}
function readBasis(text, name) {
    filled(text, name);
    const ps = polynomialsIn(text, "x", 2);
    if (ps.length !== 3) throw new InputError(`${name} should be three polynomials, separated by commas (a basis of \\(\\mathbb{P}_2\\) has three); I read ${ps.length}.`);
    return ps;
}

// ----------------------------------------------------------------- fields

const MATRIX = "Rows separated by <kbd>;</kbd> and entries by spaces, as in <kbd>[5 6; 7 8]</kbd>, or use the matrix editor.";
const VECTOR3 = "As in <kbd>(5, 6, 7)</kbd>.";
const VECTOR2 = "As in <kbd>(5, 6)</kbd>.";
const matrixField = (key, label, rows, cols, extra = {}) => Object.assign({ key, label, type: "matrix", rows, cols, help: MATRIX }, extra);
const vectorField = (key, label, n, extra = {}) => Object.assign({ key, label, type: "vector", help: n === 2 ? VECTOR2 : VECTOR3 }, extra);

// The characteristic polynomial det(λI - A) of a 3 × 3 matrix, as
// [constant, λ, λ², λ³].
function characteristic3(A) {
    const minor = (i, j) => A[i][i].mul(A[j][j]).sub(A[i][j].mul(A[j][i]));
    const trace = A[0][0].add(A[1][1]).add(A[2][2]);
    return [det(A).neg(), minor(0, 1).add(minor(0, 2)).add(minor(1, 2)), trace.neg(), ONE];
}

export const CONSTRUCT = {
    // ------------------------------------------------------------ Chapter 1
    "cx1-no-solutions": {
        fields: [matrixField("aug", "The augmented matrix of your two equations", 2, 4, { bar: true, help: "One row for each equation: its three coefficients, then its constant after the bar <kbd>|</kbd>. Type it as <kbd>[a b c | d; e f g | h]</kbd> with your numbers, or use the matrix editor." })],
        check(v) {
            const M = readMatrix(v.aug, "The augmented matrix", 2, 4, { bar: true });
            const A = M.map((r) => r.slice(0, 3)), b = col(M, 3);
            const zeroRows = [0, 1].filter((i) => zeroV(A[i]));
            const sol = solve(A, b);
            return {
                checks: [
                    cond(!zeroRows.length, "Each equation has a nonzero coefficient.",
                        `${zeroRows.length === 2 ? "Both equations have" : `Equation ${zeroRows[0] + 1} has`} all three coefficients equal to 0; each equation needs a nonzero coefficient.`),
                    cond(!sol.consistent, "The system has no solution: row reduction ends with a row \\(\\left[\\begin{array}{ccc|c} 0 & 0 & 0 & d \\end{array}\\right]\\) with \\(d \\neq 0\\).",
                        sol.consistent ? `The system has a solution, for example \\((x_1, x_2, x_3) = ${tv(sol.particular)}\\).` : ""),
                ],
            };
        },
    },
    "cx1-line-of-solutions": {
        fields: [matrixField("aug", "The augmented matrix of your three equations", 3, 4, { bar: true, help: "One row for each equation: its three coefficients, then its constant after the bar <kbd>|</kbd>, or use the matrix editor." })],
        check(v) {
            const M = readMatrix(v.aug, "The augmented matrix", 3, 4, { bar: true });
            const A = M.map((r) => r.slice(0, 3)), b = col(M, 3);
            const zeroRows = [0, 1, 2].filter((i) => zeroV(A[i]));
            const pairs = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => rank([A[i], A[j]]) < 2);
            const sol = solve(A, b);
            const pivots = rank(A);
            const facts = [];
            if (sol.consistent && pivots === 2) facts.push(`The solutions of your system: \\((x_1, x_2, x_3) = ${tv(sol.particular)} + t\\,${tv(sol.basis[0])}\\), one for each real \\(t\\).`);
            return {
                checks: [
                    cond(!zeroRows.length, "Each equation has a nonzero coefficient.", `Equation${zeroRows.length > 1 ? "s" : ""} ${words(zeroRows.map((i) => i + 1))} ${zeroRows.length > 1 ? "have" : "has"} all three coefficients equal to 0.`),
                    cond(!pairs.length, "No two coefficient rows are proportional.", `The coefficient rows of equations ${words(pairs.map(([i, j]) => `${i + 1} and ${j + 1}`))} are proportional (one is a multiple of the other).`),
                    cond(sol.consistent, "The system is consistent.", "The system has no solution; the task asks for a consistent system."),
                    cond(pivots === 2, "The coefficient matrix has two pivots, so exactly one variable is free: a consistent system like this has a line of solutions.",
                        pivots === 3 ? "The coefficient matrix has three pivots, so no variable is free: there is at most one solution, not a line." : `The coefficient matrix has only ${plural(pivots, "pivot")}, so more than one variable is free: not a line.`),
                ],
                facts,
            };
        },
    },

    // ------------------------------------------------------------ Chapter 2
    "cx2-pairwise": {
        fields: [
            vectorField("u", "The vector \\(\\vec{u}\\)", 3), vectorField("v", "The vector \\(\\vec{v}\\)", 3), vectorField("w", "The vector \\(\\vec{w}\\)", 3),
            vectorField("c", "Your weights \\((c_1, c_2, c_3)\\) with \\(c_1\\vec{u} + c_2\\vec{v} + c_3\\vec{w} = \\vec{0}\\)", 3, { help: "Three numbers, not all zero; fractions like <kbd>3/4</kbd> are fine." }),
        ],
        check(v) {
            const vs = [readVector(v.u, "The vector \\(\\vec{u}\\)", 3), readVector(v.v, "The vector \\(\\vec{v}\\)", 3), readVector(v.w, "The vector \\(\\vec{w}\\)", 3)];
            const c = readVector(v.c, "The weights", 3, { integer: false });
            const names = ["\\vec{u}", "\\vec{v}", "\\vec{w}"];
            const pairs = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => rank(fromCols([vs[i], vs[j]])) < 2);
            const r = rank(fromCols(vs));
            const sum = comb(c, vs);
            return {
                checks: [
                    cond(!pairs.length, "Every two of your vectors are linearly independent.",
                        `${words(pairs.map(([i, j]) => `\\(${names[i]}\\) and \\(${names[j]}\\)`))} are linearly dependent (one is a multiple of the other, or is \\(\\vec{0}\\)).`),
                    cond(r < 3, "The set \\(\\{\\vec{u}, \\vec{v}, \\vec{w}\\}\\) is linearly dependent.",
                        "The three vectors are linearly independent: the matrix \\(\\begin{bmatrix} \\vec{u} & \\vec{v} & \\vec{w} \\end{bmatrix}\\) has three pivots."),
                    cond(!zeroV(c) && zeroV(sum), `\\(c_1\\vec{u} + c_2\\vec{v} + c_3\\vec{w} = \\vec{0}\\) with weights that are not all zero.`,
                        zeroV(c) ? "Your weights are all 0: that relation holds for every set of vectors. Give weights that are not all zero." : `With your weights, \\(c_1\\vec{u} + c_2\\vec{v} + c_3\\vec{w} = ${tv(sum)}\\), not \\(\\vec{0}\\).`),
                ],
            };
        },
    },
    "cx2-common-span": {
        fields: [
            { key: "p1", label: "The first pair, \\(\\vec{u}_1\\) and \\(\\vec{u}_2\\)", type: "vectors", rows: 2, help: "One vector per line, as in <kbd>(5, 6, 7)</kbd>." },
            { key: "p2", label: "The second pair, \\(\\vec{v}_1\\) and \\(\\vec{v}_2\\)", type: "vectors", rows: 2, help: "One vector per line." },
            vectorField("b", "The vector \\(\\vec{b}\\) in both spans", 3),
            vectorField("c", "Weights \\((c_1, c_2)\\) with \\(\\vec{b} = c_1\\vec{u}_1 + c_2\\vec{u}_2\\)", 2, { help: "Two numbers; fractions like <kbd>3/4</kbd> are fine." }),
            vectorField("d", "Weights \\((d_1, d_2)\\) with \\(\\vec{b} = d_1\\vec{v}_1 + d_2\\vec{v}_2\\)", 2, { help: "Two numbers; fractions are fine." }),
        ],
        check(v) {
            const U = readVectors(v.p1, "The first pair", 2, 3), V = readVectors(v.p2, "The second pair", 2, 3);
            const b = readVector(v.b, "The vector \\(\\vec{b}\\)", 3);
            const c = readVector(v.c, "The weights \\((c_1, c_2)\\)", 2, { integer: false }), d = readVector(v.d, "The weights \\((d_1, d_2)\\)", 2, { integer: false });
            const shared = U.some((u) => V.some((w) => eqV(u, w)));
            const viaU = comb(c, U), viaV = comb(d, V);
            const isGenerator = [...U, ...V].some((u) => eqV(u, b));
            return {
                checks: [
                    cond(rank(fromCols(U)) === 2 && rank(fromCols(V)) === 2, "Each pair is linearly independent, so each spans a plane.",
                        `${rank(fromCols(U)) < 2 ? "The first pair" : "The second pair"} is linearly dependent: it does not span a plane.`),
                    cond(!shared, "The two pairs have no vector in common.", "A vector is in both pairs; the task asks for pairs with no vector in common."),
                    cond(rank(fromCols([...U, ...V])) === 3, "The two spans are different planes.", rank(fromCols([...U, ...V])) < 3 ? "Your four vectors lie in one plane: the two spans are not different planes." : ""),
                    cond(!zeroV(b) && !isGenerator, "\\(\\vec{b}\\) is not \\(\\vec{0}\\) and is none of your four vectors.", zeroV(b) ? "\\(\\vec{b}\\) is \\(\\vec{0}\\), which is in every span; give a nonzero vector." : "\\(\\vec{b}\\) is one of your four vectors; give a different vector."),
                    cond(eqV(viaU, b), "\\(\\vec{b} = c_1\\vec{u}_1 + c_2\\vec{u}_2\\): it is in the first span.", `\\(c_1\\vec{u}_1 + c_2\\vec{u}_2 = ${tv(viaU)}\\), not \\(\\vec{b} = ${tv(b)}\\).`),
                    cond(eqV(viaV, b), "\\(\\vec{b} = d_1\\vec{v}_1 + d_2\\vec{v}_2\\): it is in the second span.", `\\(d_1\\vec{v}_1 + d_2\\vec{v}_2 = ${tv(viaV)}\\), not \\(\\vec{b} = ${tv(b)}\\).`),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 3
    "cx3-not-identity": {
        fields: [
            { key: "formula", label: "Your formula for \\(T\\)", type: "text", help: "As in <kbd>T(x, y) = (2x - y + 3xy, x + 4y)</kbd>, with your own numbers." },
            vectorField("u", "The vector \\(\\vec{u}\\)", 2), vectorField("v", "The vector \\(\\vec{v}\\)", 2),
        ],
        check(val) {
            filled(val.formula, "The formula");
            // The task writes T(x, y): x is the first coordinate, y the second,
            // and T(e1) means x = 1, y = 0.  A formula that declares its
            // variables must declare exactly these, in this order: under
            // T(y, x) = (x + xy, y) the first coordinate is y, and T(1, 0) is
            // (0, 1).  Such a formula is asked for again, not judged.
            const declared = declaredVariables(val.formula);
            if (declared && declared.join(",") !== "x,y") {
                throw new InputError(declared.join(",") === "y,x"
                    ? "This task writes \\(T(x, y)\\), with \\(x\\) first and \\(y\\) second; your formula starts with T(y, x), which names the coordinates the other way round. Write it as T(x, y) = ( … , … )."
                    : "Write the formula with the two variables \\(x\\) and \\(y\\), in this order, as in T(x, y) = ( … , … ).");
            }
            const T = parseTransformation(val.formula);
            if (T.vars.some((x) => x !== "x" && x !== "y")) throw new InputError("Write the formula with the variables \\(x\\) and \\(y\\), as in T(x, y) = ( … , … ).");
            if (T.entries !== 2) throw new InputError(`\\(T\\) goes from \\(\\R^2\\) to \\(\\R^2\\), so its formula has two entries, as in T(x, y) = ( … , … ); yours has ${T.entries}.`);
            T.polys.forEach((poly, i) => {
                const other = monomialsOf(poly).find((m) => !["x", "y", "xy"].includes(m));
                if (other) throw new InputError(`The task asks for entries of the form \\(ax + by + cxy\\); your ${i ? "second" : "first"} entry has ${other === "1" ? "a term without a variable (a constant)" : `the term \\(${other}\\)`}.`);
            });
            const k = T.polys.map((poly) => [coefficientOf(poly, { x: 1 }), coefficientOf(poly, { y: 1 }), coefficientOf(poly, { x: 1, y: 1 })]);
            whole(k.flat(), "The formula");
            const u = readVector(val.u, "The vector \\(\\vec{u}\\)", 2), v = readVector(val.v, "The vector \\(\\vec{v}\\)", 2);
            const at = ([p, q]) => k.map(([a, b, c]) => a.mul(p).add(b.mul(q)).add(c.mul(p).mul(q)));
            const e1 = at([ONE, ZERO]), e2 = at([ZERO, ONE]);
            const fixes = eqV(e1, [ONE, ZERO]) && eqV(e2, [ZERO, ONE]);
            const nonlinear = !k[0][2].isZero() || !k[1][2].isZero();
            const left = at(addV(u, v)), right = addV(at(u), at(v));
            return {
                checks: [
                    cond(fixes, "\\(T(\\vec{0}) = \\vec{0}\\), \\(T(\\vec{e}_1) = \\vec{e}_1\\) and \\(T(\\vec{e}_2) = \\vec{e}_2\\).",
                        !eqV(e1, [ONE, ZERO]) ? `\\(T(\\vec{e}_1) = T(1, 0) = ${tv(e1)}\\), not \\(\\vec{e}_1\\).` : `\\(T(\\vec{e}_2) = T(0, 1) = ${tv(e2)}\\), not \\(\\vec{e}_2\\).`),
                    cond(nonlinear, "\\(T\\) is not linear: its formula has an \\(xy\\) term.", "Your formula has no \\(xy\\) term, so \\(T\\) is linear; the task asks for a transformation that is not."),
                    cond(!eqV(left, right), `\\(T(\\vec{u} + \\vec{v}) = ${tv(left)}\\) and \\(T(\\vec{u}) + T(\\vec{v}) = ${tv(right)}\\) are different.`,
                        `For your \\(\\vec{u}\\) and \\(\\vec{v}\\), \\(T(\\vec{u} + \\vec{v}) = ${tv(left)} = T(\\vec{u}) + T(\\vec{v})\\): this pair does not show that additivity fails. Try another pair.`),
                ],
            };
        },
    },
    "cx3-onto-dependent": {
        fields: [matrixField("a", "The standard matrix \\(A\\) of \\(T\\)", 2, 3), vectorField("u", "The vector \\(\\vec{u}\\)", 3), vectorField("v", "The vector \\(\\vec{v}\\)", 3)],
        check(val) {
            const A = readMatrix(val.a, "The matrix \\(A\\)", 2, 3);
            const u = readVector(val.u, "The vector \\(\\vec{u}\\)", 3), v = readVector(val.v, "The vector \\(\\vec{v}\\)", 3);
            const Au = mulVec(A, u), Av = mulVec(A, v);
            const r = rank(A);
            return {
                checks: [
                    cond(r === 2, "\\(T\\) is onto: \\(A\\) has a pivot in every row.", `\\(T\\) is not onto: \\(A\\) has ${plural(r, "pivot")}, and it needs one in each of its two rows.`),
                    cond(rank(fromCols([u, v])) === 2, "\\(\\vec{u}\\) and \\(\\vec{v}\\) are linearly independent.", "\\(\\vec{u}\\) and \\(\\vec{v}\\) are linearly dependent (one is a multiple of the other, or is \\(\\vec{0}\\))."),
                    cond(eqV(Au, Av), `\\(T(\\vec{u}) = T(\\vec{v}) = ${tv(Au)}\\).`, `\\(T(\\vec{u}) = ${tv(Au)}\\) and \\(T(\\vec{v}) = ${tv(Av)}\\) are not equal.`),
                    cond(!zeroV(Au), "\\(T(\\vec{u})\\) is not \\(\\vec{0}\\).", "\\(T(\\vec{u}) = \\vec{0}\\); the task asks for a common image that is not \\(\\vec{0}\\)."),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 4
    "cx4-zero-product": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), B = readMatrix(v.b, "The matrix \\(B\\)", 2, 2);
            const AB = mulMat(A, B), BA = mulMat(B, A);
            return {
                checks: [
                    cond(!zeroM(A) && !zeroM(B), "Neither \\(A\\) nor \\(B\\) is the zero matrix.", `${zeroM(A) ? "\\(A\\)" : "\\(B\\)"} is the zero matrix; the task asks for two nonzero matrices.`),
                    cond(zeroM(AB), "\\(AB = 0\\).", `\\(AB = ${tm(AB)}\\), which is not the zero matrix.`),
                    cond(!zeroM(BA), `\\(BA = ${tm(BA)} \\neq 0\\).`, "\\(BA = 0\\) as well; the task asks for \\(BA \\neq 0\\)."),
                ],
            };
        },
    },
    "cx4-symmetric-product": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), B = readMatrix(v.b, "The matrix \\(B\\)", 2, 2);
            const sym = (X) => eqM(X, transpose(X));
            const scalar = (X) => X[0][1].isZero() && X[1][0].isZero() && X[0][0].eq(X[1][1]);
            const AB = mulMat(A, B);
            const name = (f) => (f(A) ? "\\(A\\)" : "\\(B\\)");
            return {
                checks: [
                    cond(sym(A) && sym(B), "\\(A\\) and \\(B\\) are symmetric.", `${!sym(A) ? "\\(A\\)" : "\\(B\\)"} is not symmetric: it is not equal to its transpose.`),
                    cond(rank(A) === 2 && rank(B) === 2, "\\(A\\) and \\(B\\) are invertible.", `${rank(A) < 2 ? "\\(A\\)" : "\\(B\\)"} is not invertible: its columns are linearly dependent.`),
                    cond(!scalar(A) && !scalar(B), "Neither is a multiple of the identity matrix.", `${name(scalar)} is a multiple of the identity matrix, which the task rules out.`),
                    cond(!sym(AB), `\\(AB = ${tm(AB)}\\) is not symmetric.`, `\\(AB = ${tm(AB)}\\) is symmetric.`),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 5
    "cx5-same-nul": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3), matrixField("b", "The matrix \\(B\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3), B = readMatrix(v.b, "The matrix \\(B\\)", 3, 3);
            const ra = rank(A), rb = rank(B);
            const stacked = rank([...A, ...B]), side = rank(A.map((row, i) => [...row, ...B[i]]));
            const sameNul = stacked === ra && stacked === rb, sameCol = side === ra && side === rb;
            const span = (X) => { const basis = solve(X, null).basis; return basis.length ? `\\operatorname{Span}\\{${basis.map(tv).join(", ")}\\}` : "\\{\\vec{0}\\}"; };
            return {
                checks: [
                    cond(ra === 2 && rb === 2, "Both matrices have rank 2.", `\\(\\operatorname{rank} A = ${ra}\\) and \\(\\operatorname{rank} B = ${rb}\\); both should be 2.`),
                    cond(sameNul, `\\(\\operatorname{Nul} A = \\operatorname{Nul} B = ${span(A)}\\).`, `The null spaces are different: \\(\\operatorname{Nul} A = ${span(A)}\\) and \\(\\operatorname{Nul} B = ${span(B)}\\).`),
                    cond(!sameCol, "\\(\\operatorname{Col} A \\neq \\operatorname{Col} B\\): the columns of the two matrices together span more than the columns of one.", "\\(\\operatorname{Col} A = \\operatorname{Col} B\\): every column of each matrix is a combination of the columns of the other."),
                ],
            };
        },
    },
    "cx5-shared-vector": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3), vectorField("x", "The vector \\(\\vec{x}\\)", 3), vectorField("y", "The vector \\(\\vec{y}\\)", 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const x = readVector(v.x, "The vector \\(\\vec{x}\\)", 3), y = readVector(v.y, "The vector \\(\\vec{y}\\)", 3);
            const Ax = mulVec(A, x), Ay = mulVec(A, y), AA = mulMat(A, A);
            const r = rank(A);
            return {
                checks: [
                    cond(r === 2, "\\(A\\) has rank 2.", `\\(\\operatorname{rank} A = ${r}\\); the task asks for rank 2.`),
                    cond(eqV(Ax, y), "\\(\\vec{y} = A\\vec{x}\\), so \\(\\vec{y}\\) is in \\(\\operatorname{Col} A\\).", `\\(A\\vec{x} = ${tv(Ax)}\\), which is not your \\(\\vec{y} = ${tv(y)}\\).`),
                    cond(!zeroV(y), "\\(\\vec{y} \\neq \\vec{0}\\).", "\\(\\vec{y} = \\vec{0}\\); the task asks for a nonzero vector."),
                    cond(zeroV(Ay), "\\(A\\vec{y} = \\vec{0}\\), so \\(\\vec{y}\\) is in \\(\\operatorname{Nul} A\\).", `\\(A\\vec{y} = ${tv(Ay)}\\), not \\(\\vec{0}\\): \\(\\vec{y}\\) is not in \\(\\operatorname{Nul} A\\).`),
                    cond(!zeroM(AA), `\\(A^2 = ${tm(AA)} \\neq 0\\).`, "\\(A^2 = 0\\); the task asks for \\(A^2 \\neq 0\\)."),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 6
    "cx6-singular-sum": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), B = readMatrix(v.b, "The matrix \\(B\\)", 2, 2);
            const S = addM(A, B), da = det(A), db = det(B), ds = det(S);
            return {
                checks: [
                    cond(da.eq(ONE) && db.eq(ONE), "\\(\\det A = \\det B = 1\\).", `\\(\\det A = ${da.tex()}\\) and \\(\\det B = ${db.tex()}\\); both should be 1.`),
                    cond(!zeroM(S), `\\(A + B = ${tm(S)}\\) is not the zero matrix.`, "\\(A + B = 0\\), that is \\(B = -A\\), which the task rules out."),
                    cond(ds.isZero(), "\\(\\det(A + B) = 0\\), so \\(A + B\\) is not invertible.", `\\(\\det(A + B) = ${ds.tex()} \\neq 0\\), so \\(A + B = ${tm(S)}\\) is invertible.`),
                ],
            };
        },
    },
    "cx6-area-length": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2);
            const d = det(A);
            const squares = [0, 1].map((j) => dot(col(A, j), col(A, j)));
            const kept = [0, 1].filter((j) => squares[j].eq(ONE));
            return {
                checks: [
                    cond(A.flat().every((x) => !x.isZero()), "All four entries are nonzero.", "An entry of \\(A\\) is 0; the task asks for four nonzero entries."),
                    cond(d.eq(ONE), "\\(\\det A = 1\\).", `\\(\\det A = ${d.tex()}\\); it should be 1.`),
                    cond(!kept.length, `\\(\\|T(\\vec{e}_1)\\|^2 = ${squares[0].tex()}\\) and \\(\\|T(\\vec{e}_2)\\|^2 = ${squares[1].tex()}\\): neither length is 1, the length of \\(\\vec{e}_1\\) and of \\(\\vec{e}_2\\).`,
                        kept.length ? `\\(T(\\vec{e}_${kept[0] + 1})\\), column ${kept[0] + 1} of \\(A\\), still has length 1.` : ""),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 7
    "cx7-identity-matrix": {
        fields: [
            { key: "b", label: "The basis \\(\\mathcal{B}\\): \\(b_1, b_2, b_3\\)", type: "text", help: "Three polynomials separated by commas, as in <kbd>2 - x, x^2, 3x + x^2</kbd>." },
            { key: "c", label: "The basis \\(\\mathcal{C}\\): \\(c_1, c_2, c_3\\)", type: "text", help: "Three polynomials separated by commas." },
            matrixField("m", "The matrix \\(M\\) of \\(T\\), with \\(\\mathcal{B}\\) for the domain and \\(\\mathcal{C}\\) for the codomain", 3, 3, { help: "Fractions like <kbd>3/4</kbd> are fine. " + MATRIX }),
        ],
        check(v) {
            const bs = readBasis(v.b, "The basis \\(\\mathcal{B}\\)"), cs = readBasis(v.c, "The basis \\(\\mathcal{C}\\)");
            const M = readMatrix(v.m, "The matrix \\(M\\)", 3, 3, { integer: false });
            const B = fromCols(bs), C = fromCols(cs);
            const CM = mulMat(C, M);
            const wrong = [0, 1, 2].find((j) => !eqV(col(CM, j), bs[j]));
            const diagonal = M.every((row, i) => row.every((x, j) => i === j || x.isZero()));
            return {
                checks: [
                    cond(rank(B) === 3, "\\(\\mathcal{B}\\) is a basis of \\(\\mathbb{P}_2\\).", "Your three polynomials \\(b_1, b_2, b_3\\) are linearly dependent, so \\(\\mathcal{B}\\) is not a basis of \\(\\mathbb{P}_2\\)."),
                    cond(rank(C) === 3, "\\(\\mathcal{C}\\) is a basis of \\(\\mathbb{P}_2\\).", "Your three polynomials \\(c_1, c_2, c_3\\) are linearly dependent, so \\(\\mathcal{C}\\) is not a basis of \\(\\mathbb{P}_2\\)."),
                    cond(wrong === undefined, "\\(M\\) is the matrix of \\(T(p) = p\\) for these bases: column \\(j\\) holds the \\(\\mathcal{C}\\)-coordinates of \\(b_j\\).",
                        wrong === undefined ? "" : `Column ${wrong + 1} of \\(M\\) should hold the \\(\\mathcal{C}\\)-coordinates of \\(T(b_${wrong + 1}) = b_${wrong + 1}\\). With your column, \\(m_{1${wrong + 1}}c_1 + m_{2${wrong + 1}}c_2 + m_{3${wrong + 1}}c_3 = ${texPoly(col(CM, wrong))}\\), which is not \\(b_${wrong + 1} = ${texPoly(bs[wrong])}\\).`),
                    cond(!diagonal, "\\(M\\) is not a diagonal matrix.",
                        eqM(M, identity(3)) ? "\\(M\\) is the identity matrix. Choose bases in which some polynomial has different coordinates." : "\\(M\\) is diagonal. If it is the right matrix for your bases, it already differs from the identity matrix; the task asks for a matrix that is not even diagonal."),
                ],
            };
        },
    },
    "cx7-agree-on-two": {
        fields: [
            matrixField("m", "The matrix of \\(T\\) with respect to \\(\\{1, x, x^2\\}\\)", 3, 3, { help: "Fractions are fine. " + MATRIX }),
            matrixField("n", "The matrix of \\(S\\) with respect to \\(\\{1, x, x^2\\}\\)", 3, 3, { help: "Fractions are fine." }),
            { key: "p", label: "A polynomial \\(p\\) with \\(T(p) \\neq S(p)\\)", type: "text", help: "As in <kbd>2 - x + 3x^2</kbd>." },
        ],
        check(v) {
            const M = readMatrix(v.m, "The matrix of \\(T\\)", 3, 3, { integer: false }), N = readMatrix(v.n, "The matrix of \\(S\\)", 3, 3, { integer: false });
            filled(v.p, "The polynomial \\(p\\)");
            const p = polynomialIn(v.p, "x", 2);
            const first = [ONE, ONE, ZERO], second = [ZERO, ONE, ONE];
            const agree = (q) => eqV(mulVec(M, q), mulVec(N, q));
            const Tp = mulVec(M, p), Sp = mulVec(N, p);
            return {
                checks: [
                    cond(rank(M) === 3 && rank(N) === 3, "\\(T\\) and \\(S\\) are isomorphisms: both matrices are invertible.", `${rank(M) < 3 ? "\\(T\\)" : "\\(S\\)"} is not an isomorphism: its matrix is not invertible.`),
                    cond(agree(first), `\\(T(1 + x) = S(1 + x) = ${texPoly(mulVec(M, first))}\\).`, `\\(T(1 + x) = ${texPoly(mulVec(M, first))}\\) and \\(S(1 + x) = ${texPoly(mulVec(N, first))}\\) are not equal.`),
                    cond(agree(second), `\\(T(x + x^2) = S(x + x^2) = ${texPoly(mulVec(M, second))}\\).`, `\\(T(x + x^2) = ${texPoly(mulVec(M, second))}\\) and \\(S(x + x^2) = ${texPoly(mulVec(N, second))}\\) are not equal.`),
                    cond(!eqV(Tp, Sp), `For your \\(p\\): \\(T(p) = ${texPoly(Tp)}\\) and \\(S(p) = ${texPoly(Sp)}\\) are different.`,
                        eqM(M, N) ? "\\(T\\) and \\(S\\) are the same transformation: the two matrices are equal." : `\\(T(p) = S(p) = ${texPoly(Tp)}\\) for your \\(p\\): choose a polynomial on which they differ.`),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 8
    "cx8-same-charpoly": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3), matrixField("b", "The matrix \\(B\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3), B = readMatrix(v.b, "The matrix \\(B\\)", 3, 3);
            const target = [Q.of(4), ZERO, Q.of(-3), ONE];   // (λ - 2)²(λ + 1) = λ³ - 3λ² + 4
            const cA = characteristic3(A), cB = characteristic3(B);
            // With this characteristic polynomial the eigenvalue -1 has a line of
            // eigenvectors, and the matrix is diagonalizable exactly when the
            // eigenspace for 2 has dimension 2 (Theorem 8.22).
            const a2 = 3 - rank(shift(A, Q.of(2))), b2 = 3 - rank(shift(B, Q.of(2)));
            const both = eqV(cA, target) && eqV(cB, target);
            const show = (c) => texPoly(c, "\\lambda", true);
            const charText = (name, c) => cond(eqV(c, target), `\\(${name}\\) has characteristic polynomial \\((\\lambda - 2)^2(\\lambda + 1)\\).`,
                `The characteristic polynomial of \\(${name}\\) is \\(${show(c)}\\), not \\((\\lambda - 2)^2(\\lambda + 1) = \\lambda^3 - 3\\lambda^2 + 4\\).`);
            return {
                checks: [
                    charText("A", cA),
                    charText("B", cB),
                    !both ? notChecked("One diagonalizable and the other not: this is read from the eigenspaces for \\(\\lambda = 2\\), once both matrices have the characteristic polynomial asked for.")
                        : cond(a2 !== b2, `One is diagonalizable and the other is not: the eigenspace for \\(\\lambda = 2\\) has dimension ${a2} for \\(A\\) and ${b2} for \\(B\\).`,
                            `The eigenspace for \\(\\lambda = 2\\) has dimension ${a2} for \\(A\\) and ${b2} for \\(B\\): ${a2 === 2 ? "both matrices are diagonalizable" : "neither matrix is diagonalizable"}. The task asks for one of each.`),
                ],
            };
        },
    },
    "cx8-diagonalizable-sum": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), B = readMatrix(v.b, "The matrix \\(B\\)", 2, 2);
            const disc = (X) => { const t = X[0][0].add(X[1][1]); return t.mul(t).sub(det(X).mul(4)); };
            const S = addM(A, B), SS = mulMat(S, S);
            const eig = (name, X) => {
                const t = X[0][0].add(X[1][1]), d = disc(X);
                const poly = texPoly([det(X), t.neg(), ONE], "\\lambda", true);
                return cond(positive(d), `\\(${name}\\) has two different real eigenvalues: the roots of \\(${poly}\\).`,
                    `\\(${name}\\) does not have two different real eigenvalues: its characteristic polynomial \\(${poly}\\) has ${d.isZero() ? "one repeated root" : "no real root"}.`);
            };
            return {
                checks: [
                    eig("A", A),
                    eig("B", B),
                    cond(!zeroM(S), `\\(A + B = ${tm(S)}\\) is not the zero matrix.`, "\\(A + B = 0\\); the task asks for a nonzero sum."),
                    cond(zeroM(SS), "\\((A + B)^2 = 0\\).", `\\((A + B)^2 = ${tm(SS)}\\), which is not the zero matrix.`),
                ],
            };
        },
    },

    // ------------------------------------------------------------ Chapter 9
    "cx9-no-convergence": {
        fields: [
            matrixField("t", "The transition matrix \\(T\\)", 3, 3, { help: "Each column adds up to 1; fractions like <kbd>1/3</kbd> are fine. " + MATRIX }),
            vectorField("s", "The steady state \\(\\vec{s}\\)", 3, { help: "As in <kbd>(1/2, 1/4, 1/4)</kbd>." }),
            vectorField("v", "The initial probability vector \\(\\vec{v}\\)", 3, { help: "Three numbers that add up to 1." }),
        ],
        check(val) {
            const T = readMatrix(val.t, "The matrix \\(T\\)", 3, 3, { integer: false });
            const s = readVector(val.s, "The vector \\(\\vec{s}\\)", 3, { integer: false }), v = readVector(val.v, "The vector \\(\\vec{v}\\)", 3, { integer: false });
            const sum = (xs) => xs.reduce((a, x) => a.add(x), ZERO);
            const probability = (xs) => xs.every((x) => !negative(x)) && sum(xs).eq(ONE);
            const badColumn = [0, 1, 2].find((j) => !probability(col(T, j)));
            const Ts = mulVec(T, s), Tv = mulVec(T, v), T3v = mulVec(T, mulVec(T, Tv));
            const free = 3 - rank(shift(T, ONE));
            return {
                checks: [
                    cond(badColumn === undefined, "\\(T\\) is a stochastic matrix.",
                        badColumn === undefined ? "" : `\\(T\\) is not stochastic: column ${badColumn + 1} ${col(T, badColumn).some(negative) ? "has a negative entry" : `adds up to \\(${sum(col(T, badColumn)).tex()}\\), not 1`}.`),
                    cond(probability(s) && probability(v), "\\(\\vec{s}\\) and \\(\\vec{v}\\) are probability vectors.", `${!probability(s) ? "\\(\\vec{s}\\)" : "\\(\\vec{v}\\)"} is not a probability vector: its entries should be nonnegative and add up to 1.`),
                    cond(eqV(Ts, s), "\\(T\\vec{s} = \\vec{s}\\): \\(\\vec{s}\\) is a steady state.", `\\(T\\vec{s} = ${tv(Ts)}\\), not \\(\\vec{s}\\).`),
                    cond(free === 1, "\\((T - I)\\vec{x} = \\vec{0}\\) has exactly one free variable, so \\(T\\) has only one steady state.", `\\((T - I)\\vec{x} = \\vec{0}\\) has ${plural(free, "free variable")}, not one${free > 1 ? ": \\(T\\) has more than one steady state" : ""}.`),
                    cond(eqV(T3v, v), "\\(T^3\\vec{v} = \\vec{v}\\).", `\\(T^3\\vec{v} = ${tv(T3v)}\\), not \\(\\vec{v}\\).`),
                    cond(!eqV(Tv, v), `\\(T\\vec{v} = ${tv(Tv)} \\neq \\vec{v}\\).`, "\\(T\\vec{v} = \\vec{v}\\): the chain does not move from \\(\\vec{v}\\)."),
                ],
            };
        },
    },
    "cx9-pagerank": {
        fields: [{ key: "links", label: "The links of your network", type: "links", pages: 3 }],
        check(v) {
            const L = readMatrix(v.links, "The table of links", 3, 3);
            if (L.flat().some((x) => !x.isZero() && !x.eq(ONE))) throw new InputError("The table of links has only 0 and 1: 1 where a page links to another.");
            if ([0, 1, 2].some((i) => !L[i][i].isZero())) throw new InputError("In this task no page links to itself.");
            // L[i][j] = 1 when page j + 1 links to page i + 1 (columns, as in the notes).
            const out = [0, 1, 2].map((j) => col(L, j).filter((x) => !x.isZero()).length);
            const dangling = [0, 1, 2].filter((j) => out[j] === 0);
            const reach = [0, 1, 2].map((j) => [0, 1, 2].map((i) => i === j || !L[i][j].isZero()));   // reach[j][i]: from j to i
            for (const k of [0, 1, 2]) for (const j of [0, 1, 2]) for (const i of [0, 1, 2]) if (reach[j][k] && reach[k][i]) reach[j][i] = true;
            const missing = [];
            for (const j of [0, 1, 2]) for (const i of [0, 1, 2]) if (!reach[j][i]) missing.push(`from page ${j + 1} to page ${i + 1}`);
            // The PageRank matrix T = ½H + ⅙B is computed only for a network the
            // task allows.  With a dangling page a column of H is zero and T is
            // not a stochastic matrix, so T(⅓, ⅓, ⅓) would not be a probability
            // vector, and a verdict on it would mislead.
            const allowed = !dangling.length && !missing.length;
            const H = allowed ? L.map((row) => row.map((x, j) => x.div(out[j]))) : null;
            const third = new Q(1n, 3n), u = [third, third, third];
            const Tu = allowed ? mulVec(H, u).map((x) => x.div(2).add(new Q(1n, 6n))) : null;   // ½Hu + ⅙B u, and B u = (1, 1, 1)
            return {
                checks: [
                    cond(!dangling.length, "Every page links to at least one other page.", `Page${dangling.length > 1 ? "s" : ""} ${words(dangling.map((j) => j + 1))} ${dangling.length > 1 ? "have" : "has"} no link: a dangling page.`),
                    cond(!missing.length, "There is a path of links from every page to every other page.", `There is no path of links ${missing[0]}.`),
                    !allowed ? notChecked(`Whether the uniform vector is a steady state: not computed, because this is not a network the task allows${dangling.length ? " (with a dangling page a column of \\(H\\) is \\(\\vec{0}\\), and \\(T = \\tfrac12 H + \\tfrac16 B\\) is not a stochastic matrix)" : ""}. It is computed once the conditions above hold.`)
                    : cond(!eqV(Tu, u), `For your network \\(H = ${tm(H)}\\) and \\(T\\,(\\tfrac13, \\tfrac13, \\tfrac13) = ${tv(Tu)}\\): the uniform vector is not a steady state.`,
                        `For your network \\(H = ${tm(H)}\\) and \\(T\\,(\\tfrac13, \\tfrac13, \\tfrac13) = (\\tfrac13, \\tfrac13, \\tfrac13)\\): here the uniform vector is a steady state.`),
                ],
            };
        },
    },

    // ------------------------------------------------- Construct an example
    // Chapter 1: a consistent system of three equations in four unknowns
    // with exactly two free variables and no two proportional equations.
    "ex1-two-free": {
        fields: [matrixField("aug", "The augmented matrix of your three equations", 3, 5, { bar: true, help: "One row for each equation: its four coefficients, then its constant after the bar <kbd>|</kbd>, or use the matrix editor." })],
        check(v) {
            const M = readMatrix(v.aug, "The augmented matrix", 3, 5, { bar: true });
            const A = M.map((r) => r.slice(0, 4)), b = col(M, 4);
            const pairs = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => rank([A[i], A[j]]) < 2);
            const sol = solve(A, b);
            const pivots = rank(A), free = 4 - pivots;
            const facts = [];
            if (sol.consistent && pivots === 2) facts.push(`The solutions of your system: \\((x_1, x_2, x_3, x_4) = ${tv(sol.particular)} + s\\,${tv(sol.basis[0])} + t\\,${tv(sol.basis[1])}\\), one for each pair of real numbers \\(s\\), \\(t\\).`);
            return {
                checks: [
                    cond(!pairs.length, "No two coefficient rows are proportional.", `The coefficient rows of equations ${words(pairs.map(([i, j]) => `${i + 1} and ${j + 1}`))} are proportional (one is a multiple of the other, or is all zeros).`),
                    cond(sol.consistent, "The system is consistent.", "The system has no solution: row reduction gives a row \\(\\left[\\begin{array}{cccc|c} 0 & 0 & 0 & 0 & d \\end{array}\\right]\\) with \\(d \\neq 0\\)."),
                    cond(pivots === 2, "The coefficient matrix has two pivots, so exactly two of the four variables are free.",
                        `The coefficient matrix has ${plural(pivots, "pivot")}, so ${free === 1 ? "one variable is" : `${free} variables are`} free, not two.`),
                ],
                facts,
            };
        },
    },
    // Chapter 5: a 4 × 4 matrix of rank 2 with A² = 0 (then Col A = Nul A).
    "ex5-square-zero": {
        fields: [matrixField("a", "The matrix \\(A\\)", 4, 4)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 4, 4);
            const reduced = rref(A), r = reduced.rank, AA = mulMat(A, A);
            const facts = [];
            if (r === 2 && zeroM(AA)) {
                facts.push(`For your matrix, \\(\\operatorname{Col} A = \\operatorname{Span}\\{${reduced.pivots.map((j) => tv(col(A, j))).join(", ")}\\}\\) (its pivot columns) and \\(\\operatorname{Nul} A = \\operatorname{Span}\\{${solve(A, null).basis.map(tv).join(", ")}\\}\\): two descriptions of the same plane in \\(\\R^4\\).`);
            }
            return {
                checks: [
                    cond(r === 2, "\\(A\\) has rank 2.", `\\(\\operatorname{rank} A = ${r}\\); the task asks for rank 2.`),
                    cond(zeroM(AA), "\\(A^2 = 0\\).", `\\(A^2 = ${tm(AA)}\\), which is not the zero matrix.`),
                ],
                facts,
            };
        },
    },
    // Chapter 8: a 3 × 3 integer matrix with eigenvalues 1, 2, 3, neither
    // upper nor lower triangular, with (1, 1, 1) an eigenvector for 2.  The
    // eigenvalues are checked exactly, on the characteristic polynomial.
    "ex8-eigen-design": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const target = [Q.of(-6), Q.of(11), Q.of(-6), ONE];   // (λ - 1)(λ - 2)(λ - 3) = λ³ - 6λ² + 11λ - 6
            const c = characteristic3(A);
            const below = [[1, 0], [2, 0], [2, 1]].some(([i, j]) => !A[i][j].isZero()), above = [[0, 1], [0, 2], [1, 2]].some(([i, j]) => !A[i][j].isZero());
            const ones = [ONE, ONE, ONE], image = mulVec(A, ones), two = Q.of(2);
            return {
                checks: [
                    cond(eqV(c, target), "The characteristic polynomial of \\(A\\) is \\((\\lambda - 1)(\\lambda - 2)(\\lambda - 3)\\): its eigenvalues are 1, 2 and 3.",
                        `The characteristic polynomial of \\(A\\) is \\(${texPoly(c, "\\lambda", true)}\\), not \\((\\lambda - 1)(\\lambda - 2)(\\lambda - 3) = \\lambda^3 - 6\\lambda^2 + 11\\lambda - 6\\).`),
                    cond(below && above, "\\(A\\) is neither upper nor lower triangular: it has a nonzero entry above the diagonal and one below it.",
                        !below && !above ? "\\(A\\) is diagonal: every entry off the diagonal is 0." : !below ? "\\(A\\) is upper triangular: every entry below the diagonal is 0." : "\\(A\\) is lower triangular: every entry above the diagonal is 0."),
                    cond(eqV(image, [two, two, two]), "\\(A\\,(1, 1, 1) = (2, 2, 2) = 2\\,(1, 1, 1)\\): every row of \\(A\\) adds up to 2.", `\\(A\\,(1, 1, 1) = ${tv(image)}\\), not \\(2\\,(1, 1, 1) = (2, 2, 2)\\).`),
                ],
            };
        },
    },
    // Chapter 10: a 3 × 3 symmetric matrix of rank 2 with P² = P and
    // P(1, 1, 1) = 0: the orthogonal projection onto the plane orthogonal
    // to (1, 1, 1).  (There is only one; it is still checked by conditions.)
    "ex10-plane-projection": {
        fields: [matrixField("p", "The matrix \\(P\\)", 3, 3, { help: "Fractions like <kbd>3/4</kbd> are fine. " + MATRIX })],
        check(v) {
            const P = readMatrix(v.p, "The matrix \\(P\\)", 3, 3, { integer: false });
            const PP = mulMat(P, P), r = rank(P), image = mulVec(P, [ONE, ONE, ONE]);
            return {
                checks: [
                    cond(eqM(PP, P), "\\(P^2 = P\\).", `\\(P^2 = ${tm(PP)}\\), which is not \\(P\\).`),
                    cond(eqM(P, transpose(P)), "\\(P^T = P\\): \\(P\\) is symmetric.", "\\(P\\) is not symmetric: it is not equal to its transpose."),
                    cond(r === 2, "\\(P\\) has rank 2: \\(\\operatorname{Col} P\\) is a plane.", `\\(\\operatorname{rank} P = ${r}\\); the task asks for rank 2.`),
                    cond(zeroV(image), "\\(P\\,(1, 1, 1) = \\vec{0}\\).", `\\(P\\,(1, 1, 1) = ${tv(image)}\\), not \\(\\vec{0}\\).`),
                ],
            };
        },
    },

    // ----------------------------------------------------------- Chapter 10
    "cx10-oblique-projection": {
        fields: [matrixField("p", "The matrix \\(P\\)", 2, 2), vectorField("b", "The vector \\(\\vec{b}\\)", 2), vectorField("w", "A vector \\(\\vec{w}\\) in \\(\\operatorname{Col} P\\)", 2)],
        check(v) {
            const P = readMatrix(v.p, "The matrix \\(P\\)", 2, 2);
            const b = readVector(v.b, "The vector \\(\\vec{b}\\)", 2), w = readVector(v.w, "The vector \\(\\vec{w}\\)", 2);
            const PP = mulMat(P, P), residual = subV(b, mulVec(P, b)), product = dot(residual, w);
            const r = rank(P);
            return {
                checks: [
                    cond(r === 1, "\\(P\\) has rank 1: \\(\\operatorname{Col} P\\) is a line.", `\\(\\operatorname{rank} P = ${r}\\); the task asks for rank 1.`),
                    cond(eqM(PP, P), "\\(P^2 = P\\).", `\\(P^2 = ${tm(PP)}\\), which is not \\(P\\).`),
                    cond(solve(P, w).consistent, "\\(\\vec{w}\\) is in \\(\\operatorname{Col} P\\).", "\\(\\vec{w}\\) is not in \\(\\operatorname{Col} P\\): \\(P\\vec{z} = \\vec{w}\\) has no solution."),
                    cond(!product.isZero(), `\\(\\vec{b} - P\\vec{b} = ${tv(residual)}\\) and \\((\\vec{b} - P\\vec{b}) \\cdot \\vec{w} = ${product.tex()} \\neq 0\\).`,
                        `\\(\\vec{b} - P\\vec{b} = ${tv(residual)}\\), and \\((\\vec{b} - P\\vec{b}) \\cdot \\vec{w} = 0\\): for these vectors the residual is orthogonal to \\(\\vec{w}\\).`),
                ],
            };
        },
    },
    "cx10-many-best-fits": {
        fields: [
            matrixField("a", "The matrix \\(A\\)", 3, 2), vectorField("b", "The vector \\(\\vec{b}\\)", 3),
            vectorField("x1", "A least-squares solution \\(\\vec{x}_1\\)", 2, { help: "Two numbers; fractions like <kbd>3/4</kbd> are fine." }),
            vectorField("x2", "A different least-squares solution \\(\\vec{x}_2\\)", 2, { help: "Two numbers; fractions are fine." }),
        ],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 2);
            const b = readVector(v.b, "The vector \\(\\vec{b}\\)", 3);
            const x1 = readVector(v.x1, "The vector \\(\\vec{x}_1\\)", 2, { integer: false }), x2 = readVector(v.x2, "The vector \\(\\vec{x}_2\\)", 2, { integer: false });
            const At = transpose(A), AtA = mulMat(At, A), Atb = mulVec(At, b);
            const zeroColumn = [0, 1].find((j) => zeroV(col(A, j)));
            const normal = (name, x) => {
                const left = mulVec(AtA, x);
                return cond(eqV(left, Atb), `\\(${name}\\) solves the normal equations \\(A^TA\\vec{x} = A^T\\vec{b}\\): it is a least-squares solution, with \\(A${name} = ${tv(mulVec(A, x))}\\).`,
                    `\\(${name}\\) is not a least-squares solution: \\(A^TA${name} = ${tv(left)}\\), but \\(A^T\\vec{b} = ${tv(Atb)}\\).`);
            };
            return {
                checks: [
                    cond(zeroColumn === undefined, "Both columns of \\(A\\) are nonzero.", `Column ${zeroColumn + 1} of \\(A\\) is \\(\\vec{0}\\); the task asks for two nonzero columns.`),
                    cond(!solve(A, b).consistent, "\\(\\vec{b}\\) is not in \\(\\operatorname{Col} A\\): \\(A\\vec{x} = \\vec{b}\\) is inconsistent.", "\\(\\vec{b}\\) is in \\(\\operatorname{Col} A\\): \\(A\\vec{x} = \\vec{b}\\) has a solution."),
                    cond(!eqV(x1, x2), "\\(\\vec{x}_1 \\neq \\vec{x}_2\\).", "\\(\\vec{x}_1 = \\vec{x}_2\\); the task asks for two different solutions."),
                    normal("\\vec{x}_1", x1),
                    normal("\\vec{x}_2", x2),
                ],
            };
        },
    },
};

// The kind of a task, from its id: a claim to refute, or an example to build.
export const kindOf = (id) => (String(id).startsWith("ex") ? "example" : "counterexample");

// The verdict on a construction: { ok, checks, facts }.  Each check is
// { ok, text }, with pending: true (and ok: false) for one that was not
// evaluated.  Throws an InputError when something typed cannot be read
// (never a verdict).
export function checkConstruction(id, values) {
    const task = CONSTRUCT[id];
    if (!task) throw new Error(`no construction ${id}`);
    const { checks, facts = [] } = task.check(values || {});
    return { ok: checks.every((c) => c.ok), checks, facts };
}
