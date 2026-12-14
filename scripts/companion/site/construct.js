// Constructions (scripts/COMPANION.md), of two kinds.
//
// "Construct a counterexample": twenty false claims, two per chapter (ids
// cxN-...).  The student builds matrices and vectors that refute a claim.
//
// "Construct an example": the reverse of a calculation (ids exN-...; the
// four pilot tasks, and fifty more, one for each topic that had none).
// The student designs an object that meets a list of true requirements: a matrix with given eigenvalues and a given eigenvector,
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

// ------------------------------- helpers of the fifty examples to construct
// (December 2026: one task for each topic that had none; scripts/COMPANION.md)

const qn = (n, d = 1) => new Q(n, d);
const vq = (...xs) => xs.map((x) => (x instanceof Q ? x : qn(x)));
const zeros = (...ms) => ms.flat(Infinity).filter((x) => x.isZero()).length;
const noZero = (what, ...ms) => {
    const z = zeros(...ms);
    return cond(z === 0, `No entry of ${what} is zero.`, `${z === 1 ? "One entry" : `${z} entries`} of ${what} ${z === 1 ? "is" : "are"} zero; the task asks for nonzero entries.`);
};
const scaleV = (c, v) => v.map((x) => c.mul(x));
const scaleM = (c, A) => A.map((r) => scaleV(c, r));
const subM = (A, B) => A.map((r, i) => r.map((x, j) => x.sub(B[i][j])));
const parallel = (u, v) => rank([u, v]) < 2;
const inSpan = (vs, b) => rank(fromCols(vs)) === rank(fromCols([...vs, b]));
const cross = (u, v) => [u[1].mul(v[2]).sub(u[2].mul(v[1])), u[2].mul(v[0]).sub(u[0].mul(v[2])), u[0].mul(v[1]).sub(u[1].mul(v[0]))];
const trace = (A) => A.reduce((s, r, i) => s.add(r[i]), ZERO);
const pairsOf = (n) => { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; };
const sumTex = (xs) => xs.map((x, k) => (k === 0 ? x.tex() : negative(x) ? ` - ${x.neg().tex()}` : ` + ${x.tex()}`)).join("");
// a1 v1 + a2 v2 + ..., as a person writes it (no "+ -", no "1v").
function combTex(ws, names) {
    let out = "";
    ws.forEach((w, k) => {
        if (w.isZero()) return;
        const neg = negative(w), mag = neg ? w.neg() : w;
        out += out ? (neg ? " - " : " + ") : (neg ? "-" : "");
        out += (mag.eq(ONE) ? "" : mag.tex() + "\\,") + names[k];
    });
    return out || "0";
}
const planeTex = (n) => `${combTex(primitive(n), ["x_1", "x_2", "x_3"])} = 0`;
// The multiple of v with integer entries, no common factor, first nonzero entry positive.
function primitive(v) {
    const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
    const L = v.reduce((l, x) => (l / gcd(l, x.d)) * x.d, 1n);
    let ints = v.map((x) => x.n * (L / x.d));
    const g = ints.reduce((acc, x) => gcd(acc, x), 0n) || 1n;
    ints = ints.map((x) => x / g);
    const first = ints.find((x) => x !== 0n);
    if (first !== undefined && first < 0n) ints = ints.map((x) => -x);
    return ints.map((x) => qn(x));
}
// The cofactor expansion of a 3 × 3 determinant along row 1, written out.
function expansion3(A) {
    const m = (j) => { const c = [0, 1, 2].filter((k) => k !== j); return A[1][c[0]].mul(A[2][c[1]]).sub(A[1][c[1]].mul(A[2][c[0]])); };
    return [0, 1, 2].map((j) => `${j === 0 ? "" : j === 1 ? " - " : " + "}${A[0][j].tex()}\\,(${m(j).tex()})`).join("");
}
// What an elementary matrix does (Definition 4.56), or null.  Scaling by 1
// and adding 0 times a row (the identity) do not count.
function elementaryType(E) {
    const n = E.length, I = identity(n), diff = [];
    E.forEach((r, i) => r.forEach((x, j) => { if (!x.eq(I[i][j])) diff.push([i, j]); }));
    if (diff.length === 1) {
        const [i, j] = diff[0];
        if (i === j) return E[i][i].isZero() ? null : { type: "scaling", text: `multiplies row ${i + 1} by \\(${E[i][i].tex()}\\)` };
        return { type: "replacement", text: `adds \\(${E[i][j].tex()}\\) times row ${j + 1} to row ${i + 1}` };
    }
    if (diff.length === 4) {
        const rows = [...new Set(diff.map(([i]) => i))];
        if (rows.length === 2) {
            const P = identity(n).map((r) => r.slice());
            [P[rows[0]], P[rows[1]]] = [P[rows[1]], P[rows[0]]];
            if (eqM(E, P)) return { type: "interchange", text: `interchanges rows ${rows[0] + 1} and ${rows[1] + 1}` };
        }
    }
    return null;
}
function readPoly(text, name) {
    filled(text, name);
    return polynomialIn(text, "x", 2);
}
function readPolys(text, name, count) {
    filled(text, name);
    const ps = polynomialsIn(text, "x", 2);
    if (ps.length !== count) throw new InputError(`${name} should be ${count} polynomials, separated by commas; I read ${ps.length}.`);
    return ps;
}
// A list of vectors whose number is part of the answer: the message never
// says how many are expected.
function readVectorList(text, name, n) {
    filled(text, name);
    const vs = parseVectors(text);
    if (!vs.length) throw new InputError(`${name}: write each vector in brackets, one per line.`);
    vs.forEach((v, k) => {
        if (v.length !== n) throw new InputError(`${name}: vector ${k + 1} should have ${plural(n, "entry", "entries")}; it has ${v.length}.`);
    });
    whole(vs.flat(), name);
    return vs;
}
function readLinearFormula(text) {
    filled(text, "The formula");
    const declared = declaredVariables(text);
    if (declared && declared.join(",") !== "x,y") {
        throw new InputError(declared.join(",") === "y,x"
            ? "This task writes \\(T(x, y)\\), with \\(x\\) first and \\(y\\) second; your formula starts with T(y, x), which names the coordinates the other way round. Write it as T(x, y) = ( … , … )."
            : "Write the formula with the two variables \\(x\\) and \\(y\\), in this order, as in T(x, y) = ( … , … ).");
    }
    const T = parseTransformation(text);
    if (T.vars.some((x) => x !== "x" && x !== "y")) throw new InputError("Write the formula with the variables \\(x\\) and \\(y\\), as in T(x, y) = ( … , … ).");
    if (T.entries !== 2) throw new InputError(`\\(T\\) goes from \\(\\R^2\\) to \\(\\R^2\\), so its formula has two entries, as in T(x, y) = ( … , … ); yours has ${T.entries}.`);
    T.polys.forEach((poly, i) => {
        const other = monomialsOf(poly).find((m) => !["x", "y"].includes(m));
        if (other) throw new InputError(`The task asks for entries of the form \\(ax + by\\); your ${i ? "second" : "first"} entry has ${other === "1" ? "a term without a variable (a constant)" : `the term \\(${other}\\)`}.`);
    });
    const M = T.polys.map((poly) => [coefficientOf(poly, { x: 1 }), coefficientOf(poly, { y: 1 })]);
    whole(M.flat(), "The formula");
    return M;
}
const FRACTIONS = "Fractions like <kbd>3/4</kbd> are fine. ";
const vectorsField = (key, label, rows, n) => ({ key, label, type: "vectors", rows, help: `One vector per line, as in <kbd>${n === 4 ? "(5, 6, 7, 8)" : n === 2 ? "(5, 6)" : "(5, 6, 7)"}</kbd>.` });
const polyField = (key, label, help = "As in <kbd>3 - x + 2x^2</kbd>; fractions like <kbd>3/2</kbd> are fine.") => ({ key, label, type: "text", help });
const augField = (key, label, rows, cols, what) => matrixField(key, label, rows, cols, { bar: true, help: `One row for each equation: ${what}, then its constant after the bar <kbd>|</kbd>, or use the matrix editor.` });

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

    // ------------------------------------------ fifty examples to construct
    // One for each topic that had none (December 2026); the texts are in
    // content/chN.toml, the conditions here.  `facts` are shown after an
    // accepted answer: what the check found in the student's own answer.

    // Chapter 1
    "ex1-prescribed-line": {
        fields: [augField("aug", "The augmented matrix of your two equations", 2, 4, "its three coefficients")],
        check(v) {
            const M = readMatrix(v.aug, "The augmented matrix", 2, 4, { bar: true });
            const A = M.map((r) => r.slice(0, 3)), b = col(M, 3);
            const atP = mulVec(A, vq(1, 0, 2)), atD = mulVec(A, vq(1, 1, -1));
            const sol = solve(A, b);
            const facts = [];
            if (sol.consistent && sol.basis.length === 1) facts.push(`Row reduction of your system gives the solutions \\((x_1, x_2, x_3) = ${tv(sol.particular)} + t\\,${tv(sol.basis[0])}\\): the line \\((1, 0, 2) + t\\,(1, 1, -1)\\), perhaps with another point on it and another parameter.`);
            return {
                checks: [
                    noZero("the coefficients", A),
                    cond(eqV(atP, b), "\\((1, 0, 2)\\) solves both equations.", `At \\((1, 0, 2)\\) the left sides are \\(${tv(atP)}\\), but the constants are \\(${tv(b)}\\).`),
                    cond(zeroV(atD), "In each equation the third coefficient is the sum of the first two: \\((1, 1, -1)\\) solves the homogeneous equations, so the whole line solves the system.", `\\(A(1, 1, -1) = ${tv(atD)}\\), not \\(\\vec{0}\\): moving along the line changes the left sides.`),
                    cond(rank(A) === 2, "The two coefficient rows are not proportional: two pivots, so the solutions form a line, not a plane.", "The two coefficient rows are proportional: one pivot, so the solutions would form a plane."),
                ],
                facts,
            };
        },
    },
    "ex1-three-lines": {
        fields: [augField("aug", "The augmented matrix of your three equations", 3, 3, "the coefficients of \\(x\\) and \\(y\\)")],
        check(v) {
            const M = readMatrix(v.aug, "The augmented matrix", 3, 3, { bar: true });
            const A = M.map((r) => r.slice(0, 2)), b = col(M, 2);
            const pairs = pairsOf(3), bad = pairs.filter(([i, j]) => rank([A[i], A[j]]) < 2);
            const consistent = solve(A, b).consistent;
            const facts = [];
            if (!bad.length) facts.push("Your lines meet two at a time in " + words(pairs.map(([i, j]) => `\\(${tv(solve([A[i], A[j]], [b[i], b[j]]).particular)}\\) (equations ${i + 1} and ${j + 1})`)) + ": the corners of a triangle.");
            return {
                checks: [
                    cond(!bad.length, "Every two coefficient rows have rank 2 (a nonzero \\(2 \\times 2\\) determinant): each pair of equations has exactly one common solution.", `The coefficient rows of equations ${words(bad.map(([i, j]) => `${i + 1} and ${j + 1}`))} are proportional, or zero: that pair does not have exactly one common solution.`),
                    cond(!consistent, "The three equations together have no solution: row reduction gives a row \\([\\,0 \\ \\ 0 \\mid c\\,]\\) with \\(c \\neq 0\\).", "The three equations have a common solution: your three lines pass through one point."),
                ],
                facts,
            };
        },
    },
    "ex1-equivalent-not-row-equivalent": {
        fields: [augField("s1", "The augmented matrix of the first system", 2, 3, "the coefficients of \\(x\\) and \\(y\\)"), augField("s2", "The augmented matrix of the second system", 2, 3, "the coefficients of \\(x\\) and \\(y\\)")],
        check(v) {
            const S = [readMatrix(v.s1, "The first system", 2, 3, { bar: true }), readMatrix(v.s2, "The second system", 2, 3, { bar: true })];
            const empty = S.findIndex((M) => M.some((r) => r[0].isZero() && r[1].isZero()));
            const cons = S.map((M) => solve(M.map((r) => r.slice(0, 2)), col(M, 2)).consistent);
            const R = S.map((M) => rref(M).R);
            const same = (!cons[0] && !cons[1]) || (cons[0] && cons[1] && eqM(R[0], R[1]));
            return {
                checks: [
                    cond(empty < 0, "Every equation has a nonzero coefficient.", `An equation of the ${empty ? "second" : "first"} system has both coefficients 0.`),
                    cond(same, !cons[0] ? "Both systems are inconsistent, so both have the same solutions, none: they are equivalent." : "The two systems have exactly the same solutions: they are equivalent.",
                        cons[0] !== cons[1] ? `The ${cons[0] ? "first" : "second"} system has solutions and the ${cons[0] ? "second" : "first"} has none: they are not equivalent.` : "The two systems have different solutions: they are not equivalent."),
                    cond(!eqM(R[0], R[1]), `The reduced row-echelon forms are different, \\(${texMatrix(R[0], 2)}\\) and \\(${texMatrix(R[1], 2)}\\): the augmented matrices are not row equivalent (Theorem 1.34).`,
                        `Both augmented matrices have the reduced row-echelon form \\(${texMatrix(R[0], 2)}\\): they are row equivalent.`),
                ],
            };
        },
    },
    "ex1-given-rref": {
        fields: [matrixField("a", "Your matrix", 3, 4)],
        check(v) {
            const A = readMatrix(v.a, "Your matrix", 3, 4);
            const target = [vq(1, 2, 0, -1), vq(0, 0, 1, 3), vq(0, 0, 0, 0)], R = rref(A).R;
            const facts = [];
            if (eqM(R, target)) facts.push(`Your rows are \\(a(1, 2, 0, -1) + b(0, 0, 1, 3)\\) with \\((a, b) = ${A.map((r) => `(${r[0].tex()}, ${r[2].tex()})`).join(", ")}\\).`);
            return {
                checks: [noZero("your matrix", A), cond(eqM(R, target), "The reduced row-echelon form of your matrix is \\(R\\).", `The reduced row-echelon form of your matrix is \\(${tm(R)}\\), not \\(R\\).`)],
                facts,
            };
        },
    },
    "ex1-forced-interchange": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const minor = A[0][0].mul(A[1][1]).sub(A[0][1].mul(A[1][0])), d = det(A);
            const facts = [];
            if (!A[0][0].isZero() && minor.isZero() && !d.isZero()) {
                const step = A.map((r, i) => (i === 0 ? r : subV(r, scaleV(r[0].div(A[0][0]), A[0]))));
                facts.push(`After the first step of the algorithm your matrix is \\(${tm(step)}\\): the entry in row 2, column 2 is 0 and the one below it is \\(${step[2][1].tex()}\\), so rows 2 and 3 are interchanged; \\(\\det A = ${d.tex()}\\).`);
            }
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!d.isZero(), "\\(A\\) is invertible: its reduced row-echelon form is \\(I\\).", "\\(A\\) is not invertible: its reduced row-echelon form is not \\(I\\)."),
                    cond(minor.isZero(), "\\(a_{11}a_{22} - a_{12}a_{21} = 0\\): after the first step the entry in row 2, column 2 is 0.", `\\(a_{11}a_{22} - a_{12}a_{21} = ${minor.tex()}\\), not 0: after the first step the entry in row 2, column 2 is not 0, and no interchange is needed.`),
                ],
                facts,
            };
        },
    },
    "ex1-two-right-sides": {
        fields: [matrixField("a", "The coefficient matrix \\(A\\)", 3, 3), vectorField("b", "The constants \\(\\vec{b}\\)", 3), vectorField("c", "The constants \\(\\vec{c}\\)", 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const b = readVector(v.b, "The constants \\(\\vec{b}\\)", 3), c = readVector(v.c, "The constants \\(\\vec{c}\\)", 3);
            const sb = solve(A, b), sc = solve(A, c);
            // The combinations of the rows of A that give the zero row; one of
            // them that is not 0 on c witnesses the inconsistency.
            const y = solve(transpose(A), null).basis.find((w) => !dot(w, c).isZero());
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(sb.consistent && sb.free.length > 0, "\\([\\,A \\mid \\vec{b}\\,]\\) is consistent and has a free variable: infinitely many solutions.", !sb.consistent ? "\\([\\,A \\mid \\vec{b}\\,]\\) has no solution." : "\\([\\,A \\mid \\vec{b}\\,]\\) has exactly one solution: \\(A\\) has three pivots."),
                    cond(!sc.consistent, "\\([\\,A \\mid \\vec{c}\\,]\\) is inconsistent.", "\\([\\,A \\mid \\vec{c}\\,]\\) has a solution."),
                ],
                facts: y ? [`The combination \\(${combTex(primitive(y), ["\\text{row 1}", "\\text{row 2}", "\\text{row 3}"])}\\) of the rows of your \\(A\\) is the zero row. The same combination of the constants is \\(${dot(primitive(y), b).tex()}\\) for \\(\\vec{b}\\) and \\(${dot(primitive(y), c).tex()}\\) for \\(\\vec{c}\\).`] : [],
            };
        },
    },

    // Chapter 2
    "ex2-sum-and-difference": {
        fields: [vectorField("u", "The vector \\(\\vec{u}\\)", 3), vectorField("v", "The vector \\(\\vec{v}\\)", 3)],
        check(val) {
            const u = readVector(val.u, "The vector \\(\\vec{u}\\)", 3), w = readVector(val.v, "The vector \\(\\vec{v}\\)", 3);
            const s = addV(u, w), d = subV(u, w), multiple = d[0].eq(d[1]) && d[1].eq(d[2]);
            return {
                checks: [
                    noZero("\\(\\vec{u}\\) or \\(\\vec{v}\\)", u, w),
                    cond(eqV(s, vq(2, 0, 4)), "\\(\\vec{u} + \\vec{v} = (2, 0, 4)\\).", `\\(\\vec{u} + \\vec{v} = ${tv(s)}\\), not \\((2, 0, 4)\\).`),
                    cond(multiple, `\\(\\vec{u} - \\vec{v} = ${tv(d)} = ${d[0].tex()}\\,(1, 1, 1)\\).`, `\\(\\vec{u} - \\vec{v} = ${tv(d)}\\), which is not a multiple of \\((1, 1, 1)\\).`),
                ],
                facts: [`Your \\(k\\) is \\(${d[0].tex()}\\): \\(\\vec{u} - \\vec{v} = ${d[0].tex()}\\,(1, 1, 1)\\), the diagonal of the parallelogram that goes from \\(\\vec{v}\\) to \\(\\vec{u}\\); the other diagonal is \\(\\vec{u} + \\vec{v} = (2, 0, 4)\\).`],
            };
        },
    },
    "ex2-two-products": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 3);
            const p = mulVec(A, vq(1, -1, 1)), q = mulVec(A, vq(2, 1, 0)), r = rank(A);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(zeroV(p), "\\(A(1, -1, 1) = (0, 0)\\): column 2 is the sum of columns 1 and 3.", `\\(A(1, -1, 1) = ${tv(p)}\\), not \\((0, 0)\\).`),
                    cond(eqV(q, vq(3, 3)), "\\(A(2, 1, 0) = (3, 3)\\).", `\\(A(2, 1, 0) = ${tv(q)}\\), not \\((3, 3)\\).`),
                ],
                facts: [`Your first column \\(${tv(col(A, 0))}\\) was the free choice, two integers; the other columns follow: \\(A_2 = (3, 3) - 2A_1 = ${tv(col(A, 1))}\\) and \\(A_3 = A_2 - A_1 = ${tv(col(A, 2))}\\). Your \\(A\\) has rank ${r}${r === 1 ? ": its columns are multiples of one vector, which the conditions allow" : ""}.`],
            };
        },
    },
    "ex2-plane-from-three": {
        fields: [matrixField("a", "The coefficient matrix of your three equations", 3, 4)],
        check(v) {
            const A = readMatrix(v.a, "The coefficient matrix", 3, 4);
            const pairs = pairsOf(3).filter(([i, j]) => parallel(A[i], A[j]));
            const p = mulVec(A, vq(1, 1, 1, 1)), q = mulVec(A, vq(1, -1, 1, -1)), r = rank(A), sol = solve(A, null);
            return {
                checks: [
                    noZero("the coefficients", A),
                    cond(!pairs.length, "No equation is a multiple of another.", `Equations ${words(pairs.map(([i, j]) => `${i + 1} and ${j + 1}`))} are multiples of each other.`),
                    cond(zeroV(p) && zeroV(q), "\\((1, 1, 1, 1)\\) and \\((1, -1, 1, -1)\\) are solutions.", !zeroV(p) ? `\\((1, 1, 1, 1)\\) is not a solution: \\(A(1, 1, 1, 1) = ${tv(p)}\\).` : `\\((1, -1, 1, -1)\\) is not a solution: \\(A(1, -1, 1, -1) = ${tv(q)}\\).`),
                    cond(r === 2, "The system has two pivots and exactly two free variables: no solutions outside the span of the two vectors.", `The system has ${plural(r, "pivot")}, so ${4 - r === 1 ? "one free variable" : `${4 - r} free variables`}, not two.`),
                ],
                facts: r === 2 ? [`The basic solutions of your system are \\(${sol.basis.map(tv).join("\\) and \\(")}\\); \\((1, 1, 1, 1)\\) and \\((1, -1, 1, -1)\\) are their sum and their difference.`] : [],
            };
        },
    },
    "ex2-solutions-decide-rows": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 3), vectorField("b", "The vector \\(\\vec{b}\\)", 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 3), b = readVector(v.b, "The vector \\(\\vec{b}\\)", 2);
            const p = mulVec(A, vq(1, 1, 1)), q = mulVec(A, vq(2, 3, 4)), h = mulVec(A, vq(1, -2, 1));
            const facts = [];
            if (rank(A) === 1 && !zeroV(A[0])) facts.push(`Every row of your \\(A\\) is a multiple of \\(${tv(primitive(A[0]))}\\): so \\(A\\) has rank 1, and the solutions of \\(A\\vec{x} = \\vec{b}\\) are \\((1, 1, 1) + s(1, 2, 3) + t(1, -2, 1)\\).`);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(eqV(p, b) && eqV(q, b), "\\(A(1, 1, 1) = \\vec{b}\\) and \\(A(2, 3, 4) = \\vec{b}\\).", `\\(A(1, 1, 1) = ${tv(p)}\\) and \\(A(2, 3, 4) = ${tv(q)}\\), but \\(\\vec{b} = ${tv(b)}\\).`),
                    cond(zeroV(h), "\\(A(1, -2, 1) = \\vec{0}\\).", `\\(A(1, -2, 1) = ${tv(h)}\\), not \\(\\vec{0}\\).`),
                ],
                facts,
            };
        },
    },
    "ex2-one-bad-triple": {
        fields: [vectorsField("vs", "Your four vectors \\(\\vec{u}_1, \\vec{u}_2, \\vec{u}_3, \\vec{u}_4\\)", 4, 3)],
        check(v) {
            const vs = readVectors(v.vs, "Your vectors", 4, 3);
            const pairs = pairsOf(4).filter(([i, j]) => parallel(vs[i], vs[j]));
            const triples = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
            const badT = triples.filter((t) => rank(fromCols(t.map((i) => vs[i]))) < 3);
            const facts = [];
            if (badT.length === 1 && !pairs.length) {
                const t = badT[0], out = [0, 1, 2, 3].find((i) => !t.includes(i));
                const rel = primitive(solve(fromCols(t.map((i) => vs[i])), null).basis[0]);
                facts.push(`Your bad triple is \\(${t.map((i) => `\\vec{u}_${i + 1}`).join(", ")}\\): \\(${combTex(rel, t.map((i) => `\\vec{u}_${i + 1}`))} = \\vec{0}\\), so they lie in one plane, and \\(\\vec{u}_${out + 1}\\) is off it.`);
            }
            return {
                checks: [
                    noZero("your vectors", vs),
                    cond(!pairs.length, "No two of your vectors are multiples of each other.", `Vectors ${words(pairs.map(([i, j]) => `${i + 1} and ${j + 1}`))} are multiples of each other.`),
                    cond(rank(fromCols(vs)) === 3, "The four vectors span \\(\\R^3\\).", "The four vectors do not span \\(\\R^3\\): they lie in a plane or a line."),
                    cond(badT.length === 1, "Exactly one of the four sets of three does not span \\(\\R^3\\).", `${badT.length === 0 ? "Every set of three spans" : `${badT.length} sets of three do not span`} \\(\\R^3\\); the task asks for exactly one that does not.`),
                ],
                facts,
            };
        },
    },
    "ex2-every-three-independent": {
        fields: [vectorsField("vs", "Your four vectors \\(\\vec{u}_1, \\vec{u}_2, \\vec{u}_3, \\vec{u}_4\\)", 4, 4)],
        check(v) {
            const vs = readVectors(v.vs, "Your vectors", 4, 4);
            const r = rank(fromCols(vs));
            const triples = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].filter((t) => rank(fromCols(t.map((i) => vs[i]))) < 3);
            const facts = [];
            if (r === 3 && !triples.length) facts.push(`Every dependence relation of your four vectors is a multiple of \\(${combTex(primitive(solve(fromCols(vs), null).basis[0]), ["\\vec{u}_1", "\\vec{u}_2", "\\vec{u}_3", "\\vec{u}_4"])} = \\vec{0}\\).`);
            return {
                checks: [
                    noZero("your vectors", vs),
                    cond(r < 4, "The set of all four vectors is linearly dependent.", "The four vectors are linearly independent."),
                    cond(!triples.length, "Each of the four sets of three is linearly independent.", `The set${triples.length > 1 ? "s" : ""} ${words(triples.map((t) => `\\(\\{${t.map((i) => `\\vec{u}_${i + 1}`).join(", ")}\\}\\)`))} ${triples.length > 1 ? "are" : "is"} linearly dependent.`),
                ],
                facts,
            };
        },
    },

    // Chapter 3
    "ex3-range-through-two": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 2);
            const cs = [col(A, 0), col(A, 1)], targets = [vq(1, 2, 3), vq(3, 2, 1)];
            const reach = targets.map((t) => solve(A, t));
            const missing = targets.filter((t, k) => !reach[k].consistent);
            const mult = cs.some((c) => targets.some((t) => parallel(c, t)));
            const facts = [];
            if (!missing.length && rank(A) === 2) facts.push(targets.map((t, k) => `\\(${tv(t)} = ${combTex(reach[k].particular, [tv(cs[0]), tv(cs[1])])}\\)`).join(" and ") + ": both are in the plane of your columns, \\(x_1 - 2x_2 + x_3 = 0\\).");
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!missing.length, "\\((1, 2, 3)\\) and \\((3, 2, 1)\\) are in the range of \\(T_A\\).", `\\(${tv(missing[0] || targets[0])}\\) is not in the range: \\(A\\vec{x} = ${tv(missing[0] || targets[0])}\\) has no solution.`),
                    cond(!mult, "Neither column of \\(A\\) is a multiple of \\((1, 2, 3)\\) or of \\((3, 2, 1)\\).", "A column of \\(A\\) is a multiple of \\((1, 2, 3)\\) or of \\((3, 2, 1)\\)."),
                ],
                facts,
            };
        },
    },
    "ex3-three-conditions-two": {
        fields: [matrixField("a", "The standard matrix \\(A\\) of \\(T\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const req = [[vq(1, 2, 3), vq(1, 1, 1)], [vq(1, 1, 1), vq(1, 2, 3)], [vq(2, 3, 4), vq(2, 3, 4)]];
            return {
                checks: [noZero("\\(A\\)", A), ...req.map(([x, y]) => {
                    const ax = mulVec(A, x);
                    return cond(eqV(ax, y), `\\(T${tv(x)} = ${tv(y)}\\).`, `\\(T${tv(x)} = ${tv(ax)}\\), not \\(${tv(y)}\\).`);
                })],
                facts: [`Your \\(T(\\vec{e}_3) = ${tv(col(A, 2))}\\), the third column of your matrix, is the choice the three conditions left free: \\(\\vec{e}_3\\) is not in the plane spanned by \\((1, 2, 3)\\) and \\((1, 1, 1)\\), so its value, with the first two conditions, decides \\(T\\).`],
            };
        },
    },
    "ex3-same-image": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const x = mulVec(A, vq(1, 2, 3)), y = mulVec(A, vq(3, 2, 1)), k = mulVec(A, vq(1, 0, -1)), r = rank(A);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(eqV(x, y), `\\(T_A(1, 2, 3) = T_A(3, 2, 1) = ${tv(x)}\\).`, `\\(T_A(1, 2, 3) = ${tv(x)}\\) and \\(T_A(3, 2, 1) = ${tv(y)}\\) are different.`),
                    cond(zeroV(k) && r === 2, "\\(A(1, 0, -1) = \\vec{0}\\) and \\(A\\) has two pivots: the solutions of \\(A\\vec{x} = \\vec{0}\\) are exactly the multiples of \\((1, 0, -1)\\).",
                        !zeroV(k) ? `\\(A(1, 0, -1) = ${tv(k)}\\), not \\(\\vec{0}\\).` : `\\(A\\) has ${plural(r, "pivot")}: the solutions of \\(A\\vec{x} = \\vec{0}\\) are more than the multiples of \\((1, 0, -1)\\).`),
                ],
                facts: [`In your matrix column 1 equals column 3, and \\(T_A(1 + t, 2, 3 - t) = ${tv(x)}\\) for every \\(t\\): a line of inputs with one output.`],
            };
        },
    },
    "ex3-pivots-one-three": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 4)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 4);
            const { R, pivots } = rref(A), right = pivots.join() === "0,2";
            const facts = [];
            if (right) facts.push(`In your matrix, column 2 \\(= ${R[0][1].tex()}\\,\\cdot\\) column 1 and column 4 \\(= ${combTex([R[0][3], R[1][3]], ["\\text{column 1}", "\\text{column 3}"])}\\); \\(x_2\\) and \\(x_4\\) are free. Two free variables: \\(T_A\\) is not one-to-one. A zero row in the echelon form: \\(T_A\\) is not onto.`);
            return {
                checks: [noZero("\\(A\\)", A), cond(right, "The pivot columns of \\(A\\) are columns 1 and 3, and no others.", `The pivot columns of \\(A\\) are ${pivots.length ? `column${pivots.length > 1 ? "s" : ""} ${words(pivots.map((j) => String(j + 1)))}` : "none"}, not 1 and 3.`)],
                facts,
            };
        },
    },
    "ex3-half-a-rotation": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2, { help: FRACTIONS + MATRIX })],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2, { integer: false });
            const c = A[0][0], s = A[1][0], len = c.mul(c).add(s.mul(s));
            const form = A[1][1].eq(c) && A[0][1].eq(s.neg());
            const img = mulVec(A, mulVec(A, vq(25, 0)));
            return {
                checks: [
                    cond(form && len.eq(ONE), "\\(A = \\left[\\begin{smallmatrix} c & -s \\\\ s & c \\end{smallmatrix}\\right]\\) with \\(c^2 + s^2 = 1\\): a rotation matrix.", !form ? "\\(A\\) does not have the form \\(\\left[\\begin{smallmatrix} c & -s \\\\ s & c \\end{smallmatrix}\\right]\\) of a rotation matrix." : `\\(c^2 + s^2 = ${len.tex()}\\), not 1: \\(A\\) changes lengths, so it is not a rotation.`),
                    cond(eqV(img, vq(-7, 24)), "\\(A(A(25, 0)) = (-7, 24)\\).", `\\(A(A(25, 0)) = ${tv(img)}\\), not \\((-7, 24)\\).`),
                ],
                facts: [`Your \\(c = ${c.tex()}\\) and \\(s = ${s.tex()}\\) have the same sign, as \\(2cs > 0\\) requires; reversing both signs gives the rotation through half a turn more, which applied twice is the same rotation.`],
            };
        },
    },
    "ex3-two-mirrors-quarter-turn": {
        fields: [matrixField("q", "The matrix of \\(Q\\) (applied second)", 2, 2, { help: FRACTIONS + MATRIX }), matrixField("p", "The matrix of \\(Q'\\) (applied first)", 2, 2, { help: FRACTIONS + MATRIX })],
        check(v) {
            const Qm = readMatrix(v.q, "The matrix of \\(Q\\)", 2, 2, { integer: false }), P = readMatrix(v.p, "The matrix of \\(Q'\\)", 2, 2, { integer: false });
            const isRefl = (M) => M[1][1].eq(M[0][0].neg()) && M[0][1].eq(M[1][0]) && M[0][0].mul(M[0][0]).add(M[0][1].mul(M[0][1])).eq(ONE);
            const QP = mulMat(Qm, P), e1 = col(QP, 0), e2 = col(QP, 1);
            const slope = (M) => M[1][0].div(M[0][0].add(ONE));   // the mirror of [[a, b], [b, -a]] has direction (1 + a, b)
            const both = isRefl(Qm) && isRefl(P), none = zeros(Qm, P) === 0;
            const facts = [];
            if (both && none) facts.push(`The mirror of your \\(Q'\\) is the line \\(y = ${slope(P).tex()}\\,x\\) and the mirror of \\(Q\\) is the line \\(y = ${slope(Qm).tex()}\\,x\\), \\(45^\\circ\\) further round.`);
            return {
                checks: [
                    cond(both, "Both matrices have the form \\(\\left[\\begin{smallmatrix} a & b \\\\ b & -a \\end{smallmatrix}\\right]\\) with \\(a^2 + b^2 = 1\\): reflections in lines through the origin.", `${isRefl(Qm) ? "The matrix of \\(Q'\\)" : "The matrix of \\(Q\\)"} is not the matrix of a reflection in a line through the origin.`),
                    cond(none, "No entry is zero: neither mirror is an axis or one of the lines \\(y = \\pm x\\).", "An entry is zero: a mirror is an axis or one of the lines \\(y = \\pm x\\)."),
                    cond(eqV(e1, vq(0, 1)) && eqV(e2, vq(-1, 0)), "\\(Q(Q'(\\vec{e}_1)) = \\vec{e}_2\\) and \\(Q(Q'(\\vec{e}_2)) = -\\vec{e}_1\\): the rotation through \\(\\tfrac{\\pi}{2}\\).", `\\(Q(Q'(\\vec{e}_1)) = ${tv(e1)}\\) and \\(Q(Q'(\\vec{e}_2)) = ${tv(e2)}\\): not the rotation through \\(\\tfrac{\\pi}{2}\\).`),
                ],
                facts,
            };
        },
    },
    "ex3-two-shears": {
        fields: [matrixField("v", "The matrix of the vertical shear \\(V\\)", 2, 2, { help: FRACTIONS + MATRIX }), matrixField("h", "The matrix of the horizontal shear \\(H\\)", 2, 2, { help: FRACTIONS + MATRIX }),
            matrixField("a", "The matrix \\(A\\) of \\(\\vec{x} \\mapsto H(V(\\vec{x}))\\)", 2, 2, { help: FRACTIONS + MATRIX })],
        check(val) {
            const Vm = readMatrix(val.v, "The matrix of \\(V\\)", 2, 2, { integer: false }), H = readMatrix(val.h, "The matrix of \\(H\\)", 2, 2, { integer: false });
            const A = readMatrix(val.a, "The matrix \\(A\\)", 2, 2, { integer: false });
            const vert = Vm[0][0].eq(ONE) && Vm[0][1].isZero() && Vm[1][1].eq(ONE) && !Vm[1][0].isZero();
            const hor = H[0][0].eq(ONE) && H[1][0].isZero() && H[1][1].eq(ONE) && !H[0][1].isZero();
            const c1 = mulVec(H, mulVec(Vm, vq(1, 0))), c2 = mulVec(H, mulVec(Vm, vq(0, 1)));
            const img = mulVec(A, vq(1, 1)), mid = mulVec(Vm, vq(1, 1));
            return {
                checks: [
                    cond(vert && hor, "\\(V = \\left[\\begin{smallmatrix} 1 & 0 \\\\ l & 1 \\end{smallmatrix}\\right]\\) and \\(H = \\left[\\begin{smallmatrix} 1 & k \\\\ 0 & 1 \\end{smallmatrix}\\right]\\) with \\(k, l \\neq 0\\).",
                        !vert ? "\\(V\\) is not a vertical shear \\(\\left[\\begin{smallmatrix} 1 & 0 \\\\ l & 1 \\end{smallmatrix}\\right]\\) with \\(l \\neq 0\\)." : "\\(H\\) is not a horizontal shear \\(\\left[\\begin{smallmatrix} 1 & k \\\\ 0 & 1 \\end{smallmatrix}\\right]\\) with \\(k \\neq 0\\)."),
                    cond(eqV(col(A, 0), c1) && eqV(col(A, 1), c2), "The columns of \\(A\\) are \\(H(V(\\vec{e}_1))\\) and \\(H(V(\\vec{e}_2))\\).", `The columns of \\(A\\) should be \\(H(V(\\vec{e}_1)) = ${tv(c1)}\\) and \\(H(V(\\vec{e}_2)) = ${tv(c2)}\\).`),
                    noZero("\\(A\\)", A),
                    cond(eqV(img, vq(3, 2)), "\\(A(1, 1) = (3, 2)\\).", `\\(A(1, 1) = ${tv(img)}\\), not \\((3, 2)\\).`),
                ],
                facts: [`Step by step: \\(V(1, 1) = ${tv(mid)}\\), a vertical move, then \\(H${tv(mid)} = ${tv(mulVec(H, mid))}\\), a horizontal one.`],
            };
        },
    },
    "ex3-line-to-line": {
        fields: [{ key: "formula", label: "Your formula for \\(T\\)", type: "text", help: "As in <kbd>T(x, y) = (2x - y, x + 4y)</kbd>, with your own numbers." }],
        check(v) {
            const M = readLinearFormula(v.formula);
            const t11 = mulVec(M, vq(1, 1)), t12 = mulVec(M, vq(1, 2));
            const onto = !zeroV(t12) && t12[0].eq(t12[1].neg());
            return {
                checks: [
                    cond(!zeros(M), "The four coefficients \\(a, b, c, d\\) are nonzero.", "One of the coefficients \\(a, b, c, d\\) is zero."),
                    cond(eqV(t11, vq(1, 1)), "\\(T(1, 1) = (1, 1)\\).", `\\(T(1, 1) = ${tv(t11)}\\), not \\((1, 1)\\).`),
                    cond(onto, `\\(T(1, 2) = ${tv(t12)} = ${t12[0].tex()}\\,(1, -1)\\), a nonzero multiple: \\(T\\) sends the line \\(y = 2x\\) onto the line \\(y = -x\\).`,
                        zeroV(t12) ? "\\(T(1, 2) = \\vec{0}\\): \\(T\\) sends the whole line \\(y = 2x\\) to \\(\\vec{0}\\), not onto a line." : `\\(T(1, 2) = ${tv(t12)}\\), which is not on the line \\(y = -x\\).`),
                ],
                facts: [`Your \\(k = ${t12[0].tex()}\\): \\(T(1, 2) = k\\,(1, -1)\\). The standard matrix of your \\(T\\) has determinant \\(${det(M).tex()}\\).`],
            };
        },
    },
    "ex3-onto-chosen-line": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 4)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 4);
            const r = rank(A), x = mulVec(A, vq(1, 1, 1, 1)), y = mulVec(A, vq(1, 2, 3, 4));
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(r === 3, "\\(A\\) has a pivot in every row: \\(T_A\\) is onto.", `\\(A\\) has ${plural(r, "pivot")}, not one in every row: \\(T_A\\) is not onto.`),
                    cond(eqV(x, y), `\\(T_A(1, 1, 1, 1) = T_A(1, 2, 3, 4) = ${tv(x)}\\).`, `\\(T_A(1, 1, 1, 1) = ${tv(x)}\\) and \\(T_A(1, 2, 3, 4) = ${tv(y)}\\) are different.`),
                ],
                facts: r === 3 ? [`For your matrix, the inputs with the output \\(${tv(x)}\\) are \\((1, 1, 1, 1) + t(0, 1, 2, 3)\\), with \\((1, 2, 3, 4)\\) at \\(t = 1\\).`] : [],
            };
        },
    },

    // Chapter 4
    "ex4-sum-zero": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2), matrixField("c", "The matrix \\(C\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "\\(A\\)", 2, 2), B = readMatrix(v.b, "\\(B\\)", 2, 2), C = readMatrix(v.c, "\\(C\\)", 2, 2);
            const S = addM(addM(A, B), C), D = subM(A, B);
            return {
                checks: [
                    noZero("\\(A\\), \\(B\\) or \\(C\\)", A, B, C),
                    cond(zeroM(S), "\\(A + B + C = 0\\).", `\\(A + B + C = ${tm(S)}\\), not the zero matrix.`),
                    cond(eqM(D, scaleM(qn(2), identity(2))), "\\(A - B = 2I\\).", `\\(A - B = ${tm(D)}\\), not \\(2I\\).`),
                ],
            };
        },
    },
    "ex4-square-root-of-identity": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "\\(A\\)", 2, 2), B = readMatrix(v.b, "\\(B\\)", 2, 2), I = identity(2);
            const A2 = mulMat(A, A), AB = mulMat(A, B), BA = mulMat(B, A);
            const sq = eqM(A2, I) && !eqM(A, I) && !eqM(A, scaleM(ONE.neg(), I));
            const multipleOf = (X, Y) => rank([X.flat(), Y.flat()]) < 2;
            const facts = [];
            if (eqM(AB, BA) && !A[0][1].isZero()) {
                const p = B[0][1].div(A[0][1]), q = B[0][0].sub(p.mul(A[0][0]));
                if (eqM(B, addM(scaleM(p, A), scaleM(q, I)))) facts.push(`Your \\(B = ${combTex([p, q], ["A", "I"])}\\), with \\(\\det B = ${det(B).tex()}\\)${det(B).isZero() ? ": not invertible" : ""}.`);
            }
            return {
                checks: [
                    noZero("\\(A\\) or \\(B\\)", A, B),
                    cond(sq, "\\(A^2 = I\\) and \\(A \\neq \\pm I\\).", eqM(A2, I) ? "\\(A = \\pm I\\); the task asks for another matrix." : `\\(A^2 = ${tm(A2)}\\), not \\(I\\).`),
                    cond(eqM(AB, BA), "\\(AB = BA\\): \\(A\\) and \\(B\\) commute.", `\\(AB = ${tm(AB)}\\) and \\(BA = ${tm(BA)}\\) are different.`),
                    cond(!multipleOf(B, A) && !multipleOf(B, I), "\\(B\\) is not a multiple of \\(A\\) or of \\(I\\).", `\\(B\\) is a multiple of \\(${multipleOf(B, A) ? "A" : "I"}\\).`),
                ],
                facts,
            };
        },
    },
    "ex4-commutes-with-transpose": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), At = transpose(A);
            const L = mulMat(At, A), Rr = mulMat(A, At);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!eqM(A, At), "\\(A\\) is not symmetric.", "\\(A\\) is symmetric; the task asks for a matrix that is not."),
                    cond(eqM(L, Rr), "\\(A^TA = AA^T\\).", `\\(A^TA = ${tm(L)}\\) and \\(AA^T = ${tm(Rr)}\\) are different.`),
                ],
                facts: [`For your matrix \\(A^TA = AA^T = ${tm(L)} = ${L[0][0].tex()}\\,I\\): your \\(A\\) rotates and multiplies every length by \\(\\sqrt{${L[0][0].tex()}}\\).`],
            };
        },
    },
    "ex4-inverse-is-square": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 2, 2), I = identity(2);
            const A2 = mulMat(A, A), A3 = mulMat(A2, A);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!eqM(A, I), "\\(A \\neq I\\).", "\\(A = I\\); the task asks for another matrix."),
                    cond(eqM(A3, I), "\\(A \\cdot A^2 = A^3 = I\\): \\(A\\) is invertible and \\(A^{-1} = A^2\\).", `\\(A^3 = ${tm(A3)}\\), not \\(I\\): \\(A^2\\) is not the inverse of \\(A\\).`),
                ],
                facts: [`Your \\(A\\) has \\(a + d = ${trace(A).tex()}\\), \\(\\det A = ${det(A).tex()}\\) and \\(A^2 = ${tm(A2)}\\).`],
            };
        },
    },
    "ex4-commuting-elementary": {
        fields: [matrixField("e", "The matrix \\(E\\)", 3, 3, { help: FRACTIONS + MATRIX }), matrixField("f", "The matrix \\(F\\)", 3, 3, { help: FRACTIONS + MATRIX })],
        check(v) {
            const E = readMatrix(v.e, "\\(E\\)", 3, 3, { integer: false }), F = readMatrix(v.f, "\\(F\\)", 3, 3, { integer: false });
            const te = elementaryType(E), tf = elementaryType(F), EF = mulMat(E, F), FE = mulMat(F, E);
            return {
                checks: [
                    cond(te && tf, `\\(E\\) ${te && te.text} and \\(F\\) ${tf && tf.text}: both are elementary matrices.`, `${!te ? "\\(E\\)" : "\\(F\\)"} is not an elementary matrix other than \\(I\\): it is not obtained from \\(I\\) by one interchange, one scaling by a number other than 0 and 1, or adding a nonzero multiple of one row to another.`),
                    te && tf ? cond(te.type !== tf.type, `They are of different types: ${te.type} and ${tf.type}.`, `Both are ${te.type} matrices; the task asks for two different types.`) : notChecked("The types of \\(E\\) and \\(F\\) are compared once both are elementary."),
                    cond(eqM(EF, FE), "\\(EF = FE\\).", `\\(EF = ${tm(EF)}\\) and \\(FE = ${tm(FE)}\\) are different.`),
                    cond(!elementaryType(EF), `\\(EF = ${tm(EF)}\\) is not elementary.`, `\\(EF = ${tm(EF)}\\) is itself an elementary matrix.`),
                ],
            };
        },
    },
    "ex4-one-sided-inverse": {
        fields: [matrixField("a", "The matrix \\(A\\) (\\(2 \\times 3\\))", 2, 3), matrixField("b", "The matrix \\(B\\) (\\(3 \\times 2\\))", 3, 2)],
        check(v) {
            const A = readMatrix(v.a, "\\(A\\)", 2, 3), B = readMatrix(v.b, "\\(B\\)", 3, 2);
            const AB = mulMat(A, B), BA = mulMat(B, A);
            return {
                checks: [noZero("\\(A\\) or \\(B\\)", A, B), cond(eqM(AB, identity(2)), "\\(AB = I_2\\).", `\\(AB = ${tm(AB)}\\), not \\(I_2\\).`)],
                facts: [`Your \\(BA = ${tm(BA)}\\): rank ${rank(BA)}, not \\(I_3\\).`],
            };
        },
    },

    // Chapter 5
    "ex5-union-not-subspace": {
        fields: [vectorsField("h", "Two vectors spanning \\(H\\)", 2, 3), vectorsField("k", "Two vectors spanning \\(K\\)", 2, 3), vectorField("u", "A vector \\(\\vec{u}\\) in \\(H\\)", 3), vectorField("w", "A vector \\(\\vec{w}\\) in \\(K\\)", 3)],
        check(val) {
            const H = readVectors(val.h, "The vectors spanning \\(H\\)", 2, 3), K = readVectors(val.k, "The vectors spanning \\(K\\)", 2, 3);
            const u = readVector(val.u, "The vector \\(\\vec{u}\\)", 3), w = readVector(val.w, "The vector \\(\\vec{w}\\)", 3);
            const one = vq(1, 1, 1), s = addV(u, w);
            const planes = rank(fromCols(H)) === 2 && rank(fromCols(K)) === 2;
            const inH = (x) => inSpan(H, x), inK = (x) => inSpan(K, x);
            const where = (x) => (inH(x) && inK(x) ? "in both" : inH(x) ? "in \\(H\\) only" : inK(x) ? "in \\(K\\) only" : "in neither");
            const facts = [];
            if (planes) facts.push(`Your planes are \\(H: ${planeTex(cross(H[0], H[1]))}\\) and \\(K: ${planeTex(cross(K[0], K[1]))}\\). \\(\\vec{u}\\) is ${where(u)}, \\(\\vec{w}\\) is ${where(w)}, and \\(\\vec{u} + \\vec{w} = ${tv(s)}\\) is ${where(s)}.`);
            return {
                checks: [
                    cond(planes, "Each pair of spanning vectors is linearly independent: \\(H\\) and \\(K\\) are planes.", `The vectors spanning ${rank(fromCols(H)) < 2 ? "\\(H\\)" : "\\(K\\)"} are linearly dependent: they do not span a plane.`),
                    cond(rank(fromCols([...H, ...K])) === 3, "\\(H \\neq K\\).", "Your four spanning vectors lie in one plane: \\(H = K\\)."),
                    cond(inH(one) && inK(one), "\\((1, 1, 1)\\) is in \\(H\\) and in \\(K\\).", `\\((1, 1, 1)\\) is not in ${!inH(one) ? "\\(H\\)" : "\\(K\\)"}.`),
                    cond(inH(u) && inK(w), "\\(\\vec{u}\\) is in \\(H\\) and \\(\\vec{w}\\) is in \\(K\\).", !inH(u) ? "\\(\\vec{u}\\) is not in \\(H\\)." : "\\(\\vec{w}\\) is not in \\(K\\)."),
                    cond(!inH(s) && !inK(s), `\\(\\vec{u} + \\vec{w} = ${tv(s)}\\) is in neither \\(H\\) nor \\(K\\).`, `\\(\\vec{u} + \\vec{w} = ${tv(s)}\\) is ${where(s)}.`),
                ],
                facts,
            };
        },
    },
    "ex5-basis-avoiding": {
        fields: [{ key: "vs", label: "Your basis of \\(H\\)", type: "vectors", rows: 4, help: "As many vectors as a basis of \\(H\\) needs, one per line, as in <kbd>(5, 6, 7, 8)</kbd>." }],
        check(v) {
            const vs = readVectorList(v.vs, "Your basis", 4);
            const G = [vq(1, 2, 0, 1), vq(2, 4, 1, 1), vq(0, 0, 1, -1), vq(1, 2, 1, 0)], dimH = rank(fromCols(G));
            const mult = vs.filter((x) => G.some((g) => parallel(x, g))).length, out = vs.filter((x) => !inSpan(G, x)).length;
            const r = rank(fromCols(vs));
            const facts = [];
            if (!out && r === dimH && vs.length === dimH) {
                const ab = vs.map((x) => [x[0], x[2]]);
                facts.push(`Each of your vectors is \\((a, 2a, b, a - b)\\), with \\((a, b) = ${ab.map((p) => `(${p[0].tex()}, ${p[1].tex()})`).join(", ")}\\). The matrix of these numbers has determinant \\(${det(ab).tex()} \\neq 0\\): your vectors are independent.`);
            }
            return {
                checks: [
                    noZero("your vectors", vs),
                    cond(!mult, "None of your vectors is a multiple of one of the four given vectors.", `${mult === 1 ? "One of your vectors is" : `${mult} of your vectors are`} a multiple of a given vector.`),
                    cond(!out, "Every one of your vectors is in \\(H\\).", `${out === 1 ? "One of your vectors is" : `${out} of your vectors are`} not in \\(H\\).`),
                    cond(r === vs.length && r === dimH, "Your vectors are linearly independent and span \\(H\\): a basis.", r < vs.length ? "Your vectors are linearly dependent, so they are not a basis." : r < dimH ? "Your vectors are linearly independent but do not span \\(H\\)." : "Your vectors are linearly independent, but not all in \\(H\\): not a basis of \\(H\\)."),
                ],
                facts,
            };
        },
    },
    "ex5-col-equals-col-transpose": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3), At = transpose(A);
            const r = rank(A), joint = rank(A.map((row, i) => [...row, ...At[i]]));
            const facts = [];
            if (r === 2 && joint === 2) facts.push(`For your matrix the common plane is \\(${planeTex(solve(At, null).basis[0])}\\): every column of \\(A\\) and every row of \\(A\\) lie in it.`);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(r === 2, "\\(\\operatorname{rank} A = 2\\).", `\\(\\operatorname{rank} A = ${r}\\), not 2.`),
                    cond(!eqM(A, At), "\\(A\\) is not symmetric.", "\\(A\\) is symmetric; the task asks for a matrix that is not."),
                    cond(joint === 2, "The columns of \\(A\\) and of \\(A^T\\) together span only a plane: \\(\\operatorname{Col} A = \\operatorname{Col} A^T\\).", `The columns of \\(A\\) and of \\(A^T\\) together span a space of dimension ${joint}: \\(\\operatorname{Col} A \\neq \\operatorname{Col} A^T\\).`),
                ],
                facts,
            };
        },
    },
    "ex5-kernel-and-range": {
        fields: [matrixField("a", "The standard matrix \\(A\\) of \\(T\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const k = mulVec(A, vq(1, 2, 3)), r = rank(A), sums = [0, 1, 2].map((j) => col(A, j).reduce((s, x) => s.add(x), ZERO));
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(zeroV(k), "\\(T(1, 2, 3) = \\vec{0}\\).", `\\(T(1, 2, 3) = ${tv(k)}\\), not \\(\\vec{0}\\).`),
                    cond(r === 2, "\\(\\operatorname{rank} A = 2\\): \\(\\operatorname{Ker} T\\) is exactly a line and the range is 2-dimensional.", `\\(\\operatorname{rank} A = ${r}\\), not 2.`),
                    cond(sums.every((x) => x.isZero()), "The entries in each column of \\(A\\) add up to 0: every column lies in the plane \\(x_1 + x_2 + x_3 = 0\\).", `The entries of the columns of \\(A\\) add up to \\(${sums.map((x) => x.tex()).join(", ")}\\), not all 0.`),
                ],
                facts: [`For your matrix, the weighted row sums \\(a + 2b + 3c\\) are \\(${k.map((x) => x.tex()).join(", ")}\\) (this is \\(A(1, 2, 3)\\)), the column sums are \\(${sums.map((x) => x.tex()).join(", ")}\\), and \\(\\operatorname{rank} A = ${r}\\).`],
            };
        },
    },

    // Chapter 6
    "ex6-terms-cancel": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const minor = (j) => { const c = [0, 1, 2].filter((x) => x !== j); return A[1][c[0]].mul(A[2][c[1]]).sub(A[1][c[1]].mul(A[2][c[0]])); };
            const C = [0, 1, 2].map((j) => (j === 1 ? minor(j).neg() : minor(j))), terms = C.map((c, j) => A[0][j].mul(c));
            const d = det(A), zero = [0, 1, 2].filter((j) => terms[j].isZero()).map((j) => j + 1);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!zero.length, `The three terms \\(a_{11}C_{11}, a_{12}C_{12}, a_{13}C_{13}\\) are \\(${terms.map((t) => t.tex()).join(", ")}\\): all nonzero.`, `${zero.length > 1 ? "The terms" : "The term"} \\(${zero.map((j) => `a_{1${j}}C_{1${j}}`).join(", ")}\\) ${zero.length > 1 ? "are" : "is"} 0.`),
                    cond(d.isZero(), "\\(\\det A = 0\\).", `\\(\\det A = ${d.tex()}\\), not 0.`),
                ],
                facts: (() => {
                    const out = [`Along row 1, \\(\\det A = ${sumTex(terms)} = 0\\).`];
                    const w = solve(fromCols([A[1], A[2]]), A[0]);
                    if (!zero.length && d.isZero() && w.consistent) out.push(`Row 1 of your matrix is \\(${combTex(w.particular, ["\\text{row 2}", "\\text{row 3}"])}\\).`);
                    return out;
                })(),
            };
        },
    },
    "ex6-det-one-large-entries": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const small = A.flat().filter((x) => x.sub(qn(2)).n < 0n).length, d = det(A);
            return {
                checks: [
                    cond(!small, "Every entry of \\(A\\) is at least 2.", `${small === 1 ? "One entry" : `${small} entries`} of \\(A\\) ${small === 1 ? "is" : "are"} less than 2.`),
                    cond(d.eq(ONE), "\\(\\det A = 1\\).", `\\(\\det A = ${d.tex()}\\), not 1.`),
                ],
                facts: [`By cofactors along row 1: \\(\\det A = ${expansion3(A)} = 1\\).`],
            };
        },
    },
    "ex6-double-equals-square": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const d = det(A), d2A = det(scaleM(qn(2), A)), dA2 = det(mulMat(A, A));
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!d.isZero(), `\\(A\\) is invertible: \\(\\det A = ${d.tex()} \\neq 0\\).`, "\\(\\det A = 0\\): \\(A\\) is not invertible."),
                    cond(d2A.eq(dA2), `\\(\\det(2A) = ${d2A.tex()} = \\det(A^2)\\).`, `\\(\\det(2A) = ${d2A.tex()}\\) and \\(\\det(A^2) = ${dA2.tex()}\\) are different.`),
                ],
                facts: [`Your \\(\\det A = ${d.tex()}\\): \\(\\det(2A) = 2^3 \\cdot ${d.tex()} = ${d2A.tex()}\\) and \\(\\det(A^2) = ${d.tex()}^2 = ${dA2.tex()}\\).`],
            };
        },
    },

    // Chapter 7
    "ex7-two-combinations": {
        fields: [polyField("p", "The polynomial \\(p\\)"), polyField("q", "The polynomial \\(q\\)")],
        check(v) {
            const p = readPoly(v.p, "The polynomial \\(p\\)"), q = readPoly(v.q, "The polynomial \\(q\\)");
            const lin = subV(scaleV(qn(2), p), scaleV(qn(3), q)), s = addV(p, q);
            return {
                checks: [
                    cond(!zeros(p) && !zeros(q), "\\(p\\) and \\(q\\) each have three nonzero coefficients.", `${zeros(p) ? "\\(p\\)" : "\\(q\\)"} has a zero coefficient (of \\(1\\), \\(x\\) or \\(x^2\\)).`),
                    cond(eqV(lin, vq(5, 5, 5)), "\\(2p - 3q = 5 + 5x + 5x^2\\).", `\\(2p - 3q = ${texPoly(lin)}\\), not \\(5 + 5x + 5x^2\\).`),
                    cond(s[2].isZero() && !s[1].isZero(), `\\(p + q = ${texPoly(s)}\\) has degree exactly 1.`, `\\(p + q = ${texPoly(s)}\\) does not have degree exactly 1.`),
                ],
                facts: [`Your \\(p + q = ${texPoly(s)}\\), with your free choices \\(b_0 = ${q[0].tex()}\\) and \\(b_1 = ${q[1].tex()}\\).`],
            };
        },
    },
    "ex7-two-planes-of-polynomials": {
        fields: [polyField("u", "A basis of \\(U\\): two polynomials", "Separated by commas, as in <kbd>1 + x + x^2, 2 - x + 3x^2</kbd>; fractions are fine."), polyField("w", "A basis of \\(W\\): two polynomials", "Separated by commas.")],
        check(v) {
            const U = readPolys(v.u, "The basis of \\(U\\)", 2), W = readPolys(v.w, "The basis of \\(W\\)", 2);
            const s = vq(1, 1, 1), one = vq(1, 0, 0);
            const indep = rank(fromCols(U)) === 2 && rank(fromCols(W)) === 2;
            const facts = [];
            if (indep) facts.push(`Adding \\(1\\) to your basis of \\(U\\) gives three polynomials of rank ${rank(fromCols([...U, one]))}, and to your basis of \\(W\\), rank ${rank(fromCols([...W, one]))}: so \\(1\\) is in neither plane.`);
            return {
                checks: [
                    cond(!zeros(...U, ...W), "The four polynomials have three nonzero coefficients each.", "One of your polynomials has a zero coefficient."),
                    cond(indep, "Each pair is linearly independent: \\(U\\) and \\(W\\) are 2-dimensional.", `The basis of ${rank(fromCols(U)) < 2 ? "\\(U\\)" : "\\(W\\)"} is linearly dependent.`),
                    cond(rank(fromCols([...U, ...W])) === 3, "\\(U \\neq W\\).", "\\(U = W\\): your four polynomials lie in one plane."),
                    cond(inSpan(U, s) && inSpan(W, s), "\\(1 + x + x^2\\) is in \\(U\\) and in \\(W\\).", `\\(1 + x + x^2\\) is not in ${!inSpan(U, s) ? "\\(U\\)" : "\\(W\\)"}.`),
                    cond(!inSpan(U, one) && !inSpan(W, one), "\\(1\\) is in neither \\(U\\) nor \\(W\\).", `\\(1\\) is in ${inSpan(U, one) ? "\\(U\\)" : "\\(W\\)"}.`),
                ],
                facts,
            };
        },
    },
    "ex7-polynomials-to-symmetric": {
        fields: [matrixField("t1", "\\(T(1)\\)", 2, 2, { help: FRACTIONS + MATRIX }), matrixField("tx", "\\(T(x)\\)", 2, 2, { help: FRACTIONS + MATRIX }), matrixField("tx2", "\\(T(x^2)\\)", 2, 2, { help: FRACTIONS + MATRIX })],
        check(v) {
            const Ms = [readMatrix(v.t1, "\\(T(1)\\)", 2, 2, { integer: false }), readMatrix(v.tx, "\\(T(x)\\)", 2, 2, { integer: false }), readMatrix(v.tx2, "\\(T(x^2)\\)", 2, 2, { integer: false })];
            const names = ["T(1)", "T(x)", "T(x^2)"], sym = Ms.map((M) => M[0][1].eq(M[1][0]));
            const coords = Ms.map((M) => [M[0][0], M[0][1], M[1][1]]), S = addM(addM(Ms[0], Ms[1]), Ms[2]), r = rank(coords);
            return {
                checks: [
                    noZero("\\(T(1)\\), \\(T(x)\\) or \\(T(x^2)\\)", ...Ms),
                    cond(sym.every(Boolean), "\\(T(1)\\), \\(T(x)\\) and \\(T(x^2)\\) are symmetric.", `\\(${names[sym.indexOf(false)]}\\) is not symmetric.`),
                    cond(eqM(S, identity(2)), "\\(T(1) + T(x) + T(x^2) = I\\): \\(T(1 + x + x^2) = I\\).", `\\(T(1) + T(x) + T(x^2) = ${tm(S)}\\), not \\(I\\).`),
                    cond(r === 3, "\\(T(1)\\), \\(T(x)\\), \\(T(x^2)\\) are linearly independent: \\(T\\) is one-to-one, and its range is all the symmetric matrices.", "\\(T(1)\\), \\(T(x)\\), \\(T(x^2)\\) are linearly dependent: \\(T\\) is not one-to-one."),
                ],
                facts: [`The coordinates \\((a, b, d)\\) of your three matrices \\(\\left[\\begin{smallmatrix} a & b \\\\ b & d \\end{smallmatrix}\\right]\\) are \\(${coords.map(tv).join(", ")}\\), of rank 3.`],
            };
        },
    },
    "ex7-first-coordinate-sum": {
        fields: [vectorsField("b", "Your basis \\(\\vec{b}_1, \\vec{b}_2, \\vec{b}_3\\)", 3, 3)],
        check(v) {
            const bs = readVectors(v.b, "Your basis", 3, 3);
            const sums = bs.map((b) => b.reduce((s, x) => s.add(x), ZERO)), basis = rank(fromCols(bs)) === 3;
            return {
                checks: [
                    noZero("your vectors", bs),
                    cond(basis, "\\(\\mathcal{B}\\) is a basis of \\(\\R^3\\).", "Your three vectors are linearly dependent: not a basis."),
                    basis ? cond(sums[0].eq(ONE) && sums[1].isZero() && sums[2].isZero(), "For every \\(\\vec{x}\\), the first entry of \\([\\vec{x}]_{\\mathcal{B}}\\) is \\(x_1 + x_2 + x_3\\).",
                        `The first entry of \\([\\vec{x}]_{\\mathcal{B}}\\) is not always \\(x_1 + x_2 + x_3\\): the entries of your three vectors add up to \\(${sums.map((x) => x.tex()).join(", ")}\\).`) : notChecked("Coordinates are defined only relative to a basis."),
                ],
                facts: basis ? [`For example, \\((1, 2, 3) = ${combTex(solve(fromCols(bs), vq(1, 2, 3)).particular, ["\\vec{b}_1", "\\vec{b}_2", "\\vec{b}_3"])}\\) in your basis: its first coordinate is \\(1 + 2 + 3 = 6\\).`] : [],
            };
        },
    },
    "ex7-change-of-basis-own-inverse": {
        fields: [vectorsField("b", "The basis \\(\\mathcal{B}\\): \\(\\vec{b}_1, \\vec{b}_2\\)", 2, 2), vectorsField("c", "The basis \\(\\mathcal{C}\\): \\(\\vec{c}_1, \\vec{c}_2\\)", 2, 2)],
        check(v) {
            const B = readVectors(v.b, "The basis \\(\\mathcal{B}\\)", 2, 2), C = readVectors(v.c, "The basis \\(\\mathcal{C}\\)", 2, 2), I = identity(2);
            const bases = rank(fromCols(B)) === 2 && rank(fromCols(C)) === 2;
            const P = bases ? fromCols(B.map((b) => solve(fromCols(C), b).particular)) : null, PP = P && mulMat(P, P);
            const mult = B.some((b) => C.some((c) => parallel(b, c)));
            return {
                checks: [
                    noZero("your vectors", B, C),
                    cond(bases, "\\(\\mathcal{B}\\) and \\(\\mathcal{C}\\) are bases of \\(\\R^2\\).", `${rank(fromCols(B)) < 2 ? "\\(\\mathcal{B}\\)" : "\\(\\mathcal{C}\\)"} is not a basis: its vectors are linearly dependent.`),
                    bases ? cond(eqM(PP, I) && !eqM(P, I) && !eqM(P, scaleM(ONE.neg(), I)), `\\(P_{\\mathcal{C} \\leftarrow \\mathcal{B}} = ${tm(P)}\\) and \\(P^2 = I\\): \\(P_{\\mathcal{B} \\leftarrow \\mathcal{C}} = P^{-1} = P\\), and \\(P \\neq \\pm I\\).`,
                        eqM(PP, I) ? `\\(P_{\\mathcal{C} \\leftarrow \\mathcal{B}} = ${tm(P)}\\); the task asks for a matrix other than \\(\\pm I\\).` : `\\(P_{\\mathcal{C} \\leftarrow \\mathcal{B}} = ${tm(P)}\\) and \\(P^2 = ${tm(PP)} \\neq I\\), so \\(P_{\\mathcal{B} \\leftarrow \\mathcal{C}} = P^{-1} \\neq P\\).`) : notChecked("The change-of-basis matrices are defined only for two bases."),
                    cond(!mult, "No vector of \\(\\mathcal{B}\\) is a multiple of a vector of \\(\\mathcal{C}\\).", "A vector of \\(\\mathcal{B}\\) is a multiple of a vector of \\(\\mathcal{C}\\)."),
                ],
                facts: P ? [`Your \\(P = P_{\\mathcal{C} \\leftarrow \\mathcal{B}} = ${tm(P)}\\), with \\(P^2 = I\\); its columns are \\([\\vec{b}_1]_{\\mathcal{C}}\\) and \\([\\vec{b}_2]_{\\mathcal{C}}\\).`] : [],
            };
        },
    },
    "ex7-derivative-shift": {
        fields: [polyField("b", "The basis \\(\\mathcal{B}\\): \\(b_1, b_2, b_3\\)", "Three polynomials separated by commas, as in <kbd>2, 3 + x, 1 - x + x^2</kbd>; fractions are fine.")],
        check(v) {
            const bs = readPolys(v.b, "The basis \\(\\mathcal{B}\\)", 3);
            const D = (p) => [p[1], p[2].mul(qn(2)), ZERO], ds = bs.map(D);
            return {
                checks: [
                    cond(rank(fromCols(bs)) === 3, "\\(\\mathcal{B}\\) is a basis of \\(\\mathbb{P}_2\\).", "Your three polynomials are linearly dependent: not a basis."),
                    cond(zeroV(ds[0]) && eqV(ds[1], bs[0]) && eqV(ds[2], bs[1]), "\\(D(b_1) = 0\\), \\(D(b_2) = b_1\\), \\(D(b_3) = b_2\\): the matrix of \\(D\\) relative to \\(\\mathcal{B}\\) is \\(N\\).",
                        `\\(D(b_1) = ${texPoly(ds[0])}\\), \\(D(b_2) = ${texPoly(ds[1])}\\), \\(D(b_3) = ${texPoly(ds[2])}\\); the columns of \\(N\\) ask for \\(0\\), \\(b_1\\) and \\(b_2\\).`),
                    cond(!bs[1][0].isZero() && !zeros(bs[2]), "\\(b_2\\) has a nonzero constant term and \\(b_3\\) has three nonzero coefficients.", bs[1][0].isZero() ? "\\(b_2\\) has constant term 0: it is a multiple of \\(x\\)." : "\\(b_3\\) has a zero coefficient."),
                ],
                facts: [`Your \\(b_3 = ${texPoly(bs[2])}\\), \\(b_2 = b_3' = ${texPoly(bs[1])}\\) and \\(b_1 = b_3'' = ${texPoly(bs[0])}\\).`],
            };
        },
    },

    // Chapter 8
    "ex8-eigenvalue-and-singular": {
        fields: [matrixField("a", "The matrix \\(A\\)", 2, 2), vectorField("v", "An eigenvector \\(\\vec{v}\\) for the other eigenvalue", 2, { help: "Two numbers; fractions like <kbd>3/4</kbd> are fine." })],
        check(val) {
            const A = readMatrix(val.a, "The matrix \\(A\\)", 2, 2), w = readVector(val.v, "The vector \\(\\vec{v}\\)", 2, { integer: false });
            const img = mulVec(A, vq(1, 1)), Aw = mulVec(A, w), d = det(A);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(eqV(img, vq(2, 2)), "\\(A(1, 1) = (2, 2) = 2(1, 1)\\).", `\\(A(1, 1) = ${tv(img)}\\), not \\(2(1, 1)\\).`),
                    cond(d.isZero(), "\\(\\det A = 0\\): \\(A\\) is not invertible.", `\\(\\det A = ${d.tex()} \\neq 0\\): \\(A\\) is invertible.`),
                    cond(!zeroV(w) && zeroV(Aw), "\\(\\vec{v} \\neq \\vec{0}\\) and \\(A\\vec{v} = \\vec{0}\\): \\(\\vec{v}\\) is an eigenvector for the eigenvalue 0.", zeroV(w) ? "\\(\\vec{v} = \\vec{0}\\), and an eigenvector is not zero." : `\\(A\\vec{v} = ${tv(Aw)}\\), not \\(\\vec{0}\\).`),
                ],
                facts: d.isZero() && !zeroM(A) ? [`\\(\\operatorname{Nul} A = \\operatorname{Span}\\{${solve(A, null).basis.map((b) => tv(primitive(b))).join(", ")}\\}\\); your \\(\\vec{v}\\) is one of its nonzero vectors.`] : [],
            };
        },
    },
    "ex8-triple-eigenvalue": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const c = characteristic3(A), N = shift(A, qn(2)), r = rank(N);
            return {
                checks: [noZero("\\(A\\)", A), cond(eqV(c, [qn(-8), qn(12), qn(-6), ONE]), "\\(c_A(\\lambda) = (\\lambda - 2)^3\\).", `\\(c_A(\\lambda) = ${texPoly(c, "\\lambda", true)}\\), not \\((\\lambda - 2)^3 = \\lambda^3 - 6\\lambda^2 + 12\\lambda - 8\\).`)],
                facts: [`For your matrix \\(\\operatorname{rank}(A - 2I) = ${r}\\), so the eigenspace \\(\\operatorname{Nul}(A - 2I)\\) has dimension ${3 - r}, less than the multiplicity 3: \\(A\\) is not diagonalizable. ${zeroM(mulMat(N, N)) ? "Here \\((A - 2I)^2 = 0\\)." : "Here \\((A - 2I)^2 \\neq 0\\), though \\((A - 2I)^3 = 0\\)."}`],
            };
        },
    },
    "ex8-plane-of-eigenvectors": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 3);
            const c = characteristic3(A), p = vq(1, -1, 0), q = vq(0, 1, -1), Ap = mulVec(A, p), Aq = mulVec(A, q);
            const three = eqV(Ap, scaleV(qn(3), p)) && eqV(Aq, scaleV(qn(3), q)), poly = eqV(c, [ZERO, qn(9), qn(-6), ONE]);
            const facts = [];
            if (three && poly) facts.push(`Every column of your \\(3I - A\\) is \\(\\vec{u} = ${tv(col(subM(scaleM(qn(3), identity(3)), A), 0))}\\), whose entries add up to 3, and \\(\\operatorname{Nul} A = \\operatorname{Span}\\{\\vec{u}\\}\\): the eigenvector for 0 that you chose, perhaps without noticing.`);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(poly, "\\(c_A(\\lambda) = \\lambda(\\lambda - 3)^2\\): the eigenvalues are 3, 3 and 0.", `\\(c_A(\\lambda) = ${texPoly(c, "\\lambda", true)}\\), not \\(\\lambda(\\lambda - 3)^2 = \\lambda^3 - 6\\lambda^2 + 9\\lambda\\).`),
                    cond(three, "\\(A\\vec{v} = 3\\vec{v}\\) for \\((1, -1, 0)\\) and \\((0, 1, -1)\\): every vector of the plane is an eigenvector for 3.", `\\(A(1, -1, 0) = ${tv(Ap)}\\) and \\(A(0, 1, -1) = ${tv(Aq)}\\); the task asks for 3 times each.`),
                ],
                facts,
            };
        },
    },
    "ex8-similar-to-jordan": {
        fields: [matrixField("p", "The matrix \\(P\\)", 2, 2), matrixField("b", "The matrix \\(B\\)", 2, 2)],
        check(v) {
            const P = readMatrix(v.p, "\\(P\\)", 2, 2), B = readMatrix(v.b, "\\(B\\)", 2, 2), J = [vq(2, 1), vq(0, 2)];
            const PB = mulMat(P, B), JP = mulMat(J, P), N = shift(B, qn(2));
            return {
                checks: [
                    noZero("\\(B\\)", B),
                    cond(!det(P).isZero(), "\\(P\\) is invertible.", "\\(\\det P = 0\\): \\(P\\) is not invertible."),
                    cond(eqM(PB, JP), "\\(PB = JP\\), that is, \\(B = P^{-1}JP\\).", `\\(PB = ${tm(PB)}\\) but \\(JP = ${tm(JP)}\\): \\(B \\neq P^{-1}JP\\).`),
                ],
                facts: [`Your \\(B\\) has trace \\(${trace(B).tex()}\\) and determinant \\(${det(B).tex()}\\), as \\(J\\) has. \\(B - 2I = P^{-1}(J - 2I)P = ${tm(N)}\\) is not zero, and \\((B - 2I)^2 = 0\\).`],
            };
        },
    },

    // Chapter 10
    "ex10-sixty-degrees": {
        fields: [vectorField("u", "The vector \\(\\vec{u}\\)", 3), vectorField("v", "The vector \\(\\vec{v}\\)", 3)],
        check(val) {
            const u = readVector(val.u, "The vector \\(\\vec{u}\\)", 3), w = readVector(val.v, "The vector \\(\\vec{v}\\)", 3);
            const d = dot(u, w), uu = dot(u, u), ww = dot(w, w), four = qn(4);
            const ok = positive(d) && d.mul(d).mul(four).eq(uu.mul(ww));
            const diff = subV(u, w), dd = dot(diff, diff);
            return {
                checks: [
                    noZero("\\(\\vec{u}\\) or \\(\\vec{v}\\)", u, w),
                    cond(ok, `\\(\\vec{u} \\cdot \\vec{v} = ${d.tex()}\\) is positive and \\(4(\\vec{u} \\cdot \\vec{v})^2 = ${d.mul(d).mul(four).tex()} = \\|\\vec{u}\\|^2\\|\\vec{v}\\|^2\\): \\(\\cos\\theta = \\tfrac12\\), so \\(\\theta = \\tfrac{\\pi}{3}\\).`,
                        `\\(\\vec{u} \\cdot \\vec{v} = ${d.tex()}\\), \\(\\|\\vec{u}\\|^2 = ${uu.tex()}\\), \\(\\|\\vec{v}\\|^2 = ${ww.tex()}\\): ${!positive(d) ? "the dot product is not positive, so the angle is not acute" : `\\(\\cos^2\\theta = ${d.mul(d).div(uu.mul(ww)).tex()}\\), not \\(\\tfrac14\\)`}.`),
                ],
                facts: [`\\(\\|\\vec{u}\\|^2 = ${uu.tex()}\\), \\(\\|\\vec{v}\\|^2 = ${ww.tex()}\\), \\(\\vec{u} \\cdot \\vec{v} = ${d.tex()}\\), exactly. The law of cosines: \\(\\|\\vec{u} - \\vec{v}\\|^2 = ${uu.tex()} + ${ww.tex()} - 2 \\cdot ${d.tex()} = ${dd.tex()}\\). ${uu.eq(ww) ? "Your vectors have equal lengths, so the triangle \\(\\vec{0}, \\vec{u}, \\vec{v}\\) is equilateral." : "Your vectors have different lengths, so the triangle \\(\\vec{0}, \\vec{u}, \\vec{v}\\) is not equilateral."}`],
            };
        },
    },
    "ex10-three-orthogonal-length-two": {
        fields: [vectorsField("vs", "Your vectors \\(\\vec{u}, \\vec{v}, \\vec{w}\\)", 3, 4)],
        check(v) {
            const vs = readVectors(v.vs, "Your vectors", 3, 4);
            const lens = vs.map((x) => dot(x, x)), bad = pairsOf(3).filter(([i, j]) => !dot(vs[i], vs[j]).isZero()), s = vs.reduce(addV);
            return {
                checks: [
                    noZero("your vectors", vs),
                    cond(lens.every((l) => l.eq(qn(4))), "Each vector has length 2.", `The squared lengths are \\(${lens.map((l) => l.tex()).join(", ")}\\); length 2 means squared length 4.`),
                    cond(!bad.length, "The three vectors are orthogonal to each other.", `Vectors ${words(bad.map(([i, j]) => `${i + 1} and ${j + 1}`))} are not orthogonal.`),
                ],
                facts: [`Your \\(\\vec{u} + \\vec{v} + \\vec{w} = ${tv(s)}\\) has squared length \\(${dot(s, s).tex()} = 4 + 4 + 4\\), as the Pythagorean theorem predicts. The products \\(u_iv_iw_i\\) give \\(${tv(vs[0].map((a, i) => a.mul(vs[1][i]).mul(vs[2][i])))}\\), orthogonal to your three vectors.`],
            };
        },
    },
    "ex10-null-space-is-complement": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 4)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 4), W = [vq(1, 1, 0, 1), vq(0, 1, 1, 1)];
            const out = A.map((r, i) => (inSpan(W, r) ? 0 : i + 1)).filter(Boolean), r = rank(A);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(!out.length, "Every row of \\(A\\) lies in \\(W\\).", `Row${out.length > 1 ? "s" : ""} ${words(out.map(String))} of \\(A\\) ${out.length > 1 ? "are" : "is"} not in \\(W\\).`),
                    cond(r === 2, "\\(\\operatorname{rank} A = 2\\): the rows of \\(A\\) span \\(W\\).", `\\(\\operatorname{rank} A = ${r}\\), not 2.`),
                ],
                facts: [`Your rows are \\(a(1, 1, 0, 1) + b(0, 1, 1, 1)\\) with \\((a, b) = ${A.map((row) => `(${row[0].tex()}, ${row[2].tex()})`).join(", ")}\\), and \\(\\operatorname{Nul} A = \\operatorname{Span}\\{${solve(A, null).basis.map(tv).join(", ")}\\}\\).`],
            };
        },
    },
    "ex10-integer-orthogonal-basis": {
        fields: [vectorsField("vs", "Your basis \\(\\vec{w}_1, \\vec{w}_2, \\vec{w}_3\\)", 3, 3), vectorField("c", "The coordinates \\((c_1, c_2, c_3)\\) of \\((1, 1, 1)\\)", 3, { help: "Three numbers; fractions like <kbd>3/4</kbd> are fine." })],
        check(v) {
            const vs = readVectors(v.vs, "Your basis", 3, 3), c = readVector(v.c, "The coordinates", 3, { integer: false }), x = vq(1, 1, 1);
            const bad = pairsOf(3).filter(([i, j]) => !dot(vs[i], vs[j]).isZero());
            const zeroVec = vs.some(zeroV), ratios = zeroVec ? null : vs.map((w) => dot(x, w).div(dot(w, w)));
            const wrong = ratios ? [0, 1, 2].find((i) => !c[i].eq(ratios[i])) : undefined;
            return {
                checks: [
                    noZero("your vectors", vs),
                    cond(!bad.length, "\\(\\vec{w}_i \\cdot \\vec{w}_j = 0\\) whenever \\(i \\neq j\\).", `\\(\\vec{w}_{${bad.length ? bad[0][0] + 1 : 1}} \\cdot \\vec{w}_{${bad.length ? bad[0][1] + 1 : 2}} = ${bad.length ? dot(vs[bad[0][0]], vs[bad[0][1]]).tex() : "0"}\\), not 0.`),
                    zeroVec ? notChecked("A coordinate needs \\(\\vec{w}_i \\cdot \\vec{w}_i \\neq 0\\): one of your vectors is \\(\\vec{0}\\).")
                        : cond(wrong === undefined, `\\(c_i = \\dfrac{(1, 1, 1) \\cdot \\vec{w}_i}{\\vec{w}_i \\cdot \\vec{w}_i}\\): \\((1, 1, 1) = ${combTex(c, ["\\vec{w}_1", "\\vec{w}_2", "\\vec{w}_3"])}\\).`,
                            `Your \\(c_${(wrong || 0) + 1} = ${c[wrong || 0].tex()}\\) is not \\(\\dfrac{(1, 1, 1) \\cdot \\vec{w}_${(wrong || 0) + 1}}{\\vec{w}_${(wrong || 0) + 1} \\cdot \\vec{w}_${(wrong || 0) + 1}}\\).`),
                ],
                facts: ratios ? [vs.map((w, i) => `\\((1, 1, 1) \\cdot \\vec{w}_${i + 1} = ${dot(x, w).tex()}\\) and \\(\\vec{w}_${i + 1} \\cdot \\vec{w}_${i + 1} = ${dot(w, w).tex()}\\)`).join("; ") + ". In an orthogonal basis the coordinates are these ratios: no system of equations, and no normalizing."] : [],
            };
        },
    },
    "ex10-qr-chosen-in-advance": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 2)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 2), a1 = col(A, 0), a2 = col(A, 1);
            const n1 = dot(a1, a1), m = dot(a1, a2), nine = qn(9);
            const w2 = n1.isZero() ? null : subV(a2, scaleV(m.div(n1), a1));
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(rank(A) === 2, "The columns of \\(A\\) are linearly independent.", "The columns of \\(A\\) are linearly dependent."),
                    cond(n1.eq(nine), "\\(r_{11} = \\|\\vec{a}_1\\| = 3\\).", `\\(\\|\\vec{a}_1\\|^2 = ${n1.tex()}\\), so \\(r_{11} = \\|\\vec{a}_1\\| \\neq 3\\).`),
                    cond(m.eq(nine), "\\(\\vec{a}_1 \\cdot \\vec{a}_2 = 9\\), so \\(r_{12} = \\vec{q}_1 \\cdot \\vec{a}_2 = 3\\).", `\\(\\vec{a}_1 \\cdot \\vec{a}_2 = ${m.tex()}\\), not 9.`),
                    w2 ? cond(dot(w2, w2).eq(nine), `\\(\\vec{w}_2 = ${tv(w2)}\\) has length 3: \\(r_{22} = 3\\).`, `\\(\\vec{w}_2 = ${tv(w2)}\\) has squared length \\(${dot(w2, w2).tex()}\\), not 9.`)
                        : notChecked("\\(\\vec{w}_2\\) is defined only when \\(\\vec{a}_1 \\neq \\vec{0}\\)."),
                ],
                facts: w2 ? [`For your matrix: \\(\\vec{q}_1 = \\tfrac13${tv(a1)}\\), \\(\\vec{w}_2 = ${tv(w2)}\\), \\(\\vec{q}_2 = \\tfrac13${tv(w2)}\\), and \\(A^TA = ${tm(mulMat(transpose(A), A))} = R^TR\\).`] : [],
            };
        },
    },
    "ex10-best-fit-chosen": {
        fields: [matrixField("a", "The matrix \\(A\\)", 3, 2), vectorField("b", "The vector \\(\\vec{b}\\)", 3)],
        check(v) {
            const A = readMatrix(v.a, "The matrix \\(A\\)", 3, 2), b = readVector(v.b, "The vector \\(\\vec{b}\\)", 3), At = transpose(A);
            const fit = mulVec(A, vq(1, 1)), r = subV(b, fit), left = mulVec(mulMat(At, A), vq(1, 1)), right = mulVec(At, b);
            return {
                checks: [
                    noZero("\\(A\\)", A),
                    cond(rank(A) === 2, "The columns of \\(A\\) are linearly independent.", "The columns of \\(A\\) are linearly dependent."),
                    cond(!solve(A, b).consistent, "\\(\\vec{b}\\) is not in \\(\\operatorname{Col} A\\): \\(A\\vec{x} = \\vec{b}\\) is inconsistent.", "\\(\\vec{b}\\) is in \\(\\operatorname{Col} A\\): \\(A\\vec{x} = \\vec{b}\\) has a solution."),
                    cond(eqV(left, right), "\\((1, 1)\\) solves the normal equations \\(A^TA\\vec{x} = A^T\\vec{b}\\).", `\\(A^TA(1, 1) = ${tv(left)}\\), but \\(A^T\\vec{b} = ${tv(right)}\\).`),
                ],
                facts: [`Your fitted vector is \\(A(1, 1) = ${tv(fit)}\\) and your residual \\(\\vec{r} = \\vec{b} - A(1, 1) = ${tv(r)}\\); its dot products with the columns are \\(${dot(r, col(A, 0)).tex()}\\) and \\(${dot(r, col(A, 1)).tex()}\\), and the least-squares error is \\(\\|\\vec{r}\\| = \\sqrt{${dot(r, r).tex()}}\\).`],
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
