// The companion's math engine: exact arithmetic with fractions, matrices,
// row reduction, the checks of "Check my work", and the practice problems
// of "Test my understanding".  Everything runs in the browser; nothing is
// sent anywhere.  See scripts/COMPANION.md.  Tested by engine-test.js.

// An answer or a matrix the student typed that cannot be read (a format
// problem, not a mathematical mistake).  The companion shows the message
// and does not count the attempt.
export class InputError extends Error {
    constructor(message) {
        super(message);
        this.name = "InputError";
    }
}

// ------------------------------------------------------------- fractions

const babs = (a) => (a < 0n ? -a : a);
function bgcd(a, b) {
    a = babs(a); b = babs(b);
    while (b) [a, b] = [b, a % b];
    return a;
}

export class Q {
    constructor(n, d = 1n) {
        n = BigInt(n); d = BigInt(d);
        if (d === 0n) throw new Error("division by zero");
        if (d < 0n) { n = -n; d = -d; }
        const g = bgcd(n, d) || 1n;
        this.n = n / g;
        this.d = d / g;
    }
    static of(x) {
        if (x instanceof Q) return x;
        if (typeof x === "bigint") return new Q(x);
        if (typeof x === "number") {
            if (Number.isInteger(x)) return new Q(BigInt(x));
            return Q.parse(String(x));
        }
        return Q.parse(String(x));
    }
    // "3", "-2/5", "0.25", "1e2" is not accepted (no exponents)
    static parse(s) {
        s = String(s).trim().replace(/−/g, "-");
        if (s === "?") throw new InputError("An entry is still empty (the matrix editor shows it as ?).");
        if (s === "#") throw new InputError("An entry is not one number (the matrix editor marks it in the grid).");
        let m = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
        if (m && BigInt(m[2]) === 0n) throw new InputError(`"${s}" divides by zero.`);
        if (m) return new Q(BigInt(m[1]), BigInt(m[2]));
        m = s.match(/^([+-]?)(\d*)\.(\d+)$/);
        if (m) {
            const sign = m[1] === "-" ? -1n : 1n;
            const den = 10n ** BigInt(m[3].length);
            return new Q(sign * (BigInt(m[2] || "0") * den + BigInt(m[3])), den);
        }
        m = s.match(/^[+-]?\d+$/);
        if (m) return new Q(BigInt(s));
        throw new InputError(`"${s}" is not a number`);
    }
    add(b) { b = Q.of(b); return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
    sub(b) { b = Q.of(b); return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
    mul(b) { b = Q.of(b); return new Q(this.n * b.n, this.d * b.d); }
    div(b) { b = Q.of(b); return new Q(this.n * b.d, this.d * b.n); }
    neg() { return new Q(-this.n, this.d); }
    isZero() { return this.n === 0n; }
    eq(b) { b = Q.of(b); return this.n === b.n && this.d === b.d; }
    toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
    tex() {
        if (this.d === 1n) return String(this.n);
        const sign = this.n < 0n ? "-" : "";
        return `${sign}\\frac{${babs(this.n)}}{${this.d}}`;
    }
    toNumber() { return Number(this.n) / Number(this.d); }
}

const ZERO = new Q(0n), ONE = new Q(1n);

// --------------------------------------------------------------- parsing

// A matrix typed by a student:
//   [1 2 3; 4 5 6]     1 2 3 / 4 5 6 on separate lines     [[1,2],[3,4]]
// A bar | (augmented matrix) is accepted and remembered as `bar`.
export function parseMatrix(text) {
    let s = String(text || "").trim();
    if (!s) throw new InputError("The matrix is empty.");
    s = s.replace(/\\\\/g, ";").replace(/\\begin\{[a-z]*\}(\{[^}]*\})?|\\end\{[a-z]*\}|\\left|\\right/g, " ")
         .replace(/\\amp|&/g, " ").replace(/[−–]/g, "-");
    let rows;
    if (/^\s*\[\s*\[/.test(s)) {
        rows = s.replace(/^\s*\[|\]\s*$/g, "").split(/\]\s*,?\s*\[/).map((r) => r.replace(/[[\]]/g, ""));
    } else {
        s = s.replace(/^\s*[[(]|[\])]\s*$/g, "");
        rows = s.split(/;|\n/);
    }
    // An augmented matrix has its bar in every row, in the same place, with
    // at least one entry on each side; a matrix without one has it in no row.
    let bar = -1, barred = 0;
    const out = [];
    for (const raw of rows) {
        const r = raw.replace(/[[\]()]/g, " ").trim();
        if (!r) continue;
        const n = out.length + 1;
        const parts = r.split("|");
        if (parts.length > 2) throw new InputError(`Row ${n} has more than one bar |.`);
        const tokens = parts.map((part) => part.split(/[\s,]+/).filter(Boolean));
        if (parts.length === 2) {
            barred++;
            if (!tokens[0].length || !tokens[1].length) throw new InputError(`Row ${n}: an augmented matrix needs at least one entry on each side of the bar |.`);
            if (bar === -1) bar = tokens[0].length;
            else if (bar !== tokens[0].length) throw new InputError("The bar | is not in the same place in every row.");
        }
        const cells = tokens.flat().map((tok) => Q.parse(tok));
        if (!cells.length) throw new InputError(`Row ${n} has no entries.`);
        out.push(cells);
    }
    if (!out.length) throw new InputError("The matrix is empty.");
    if (barred && barred !== out.length) throw new InputError("The bar | must be in every row of an augmented matrix (or in none).");
    const n = out[0].length;
    out.forEach((row, i) => {
        if (row.length !== n) throw new InputError(`Row ${i + 1} has ${row.length} entries; row 1 has ${n}.`);
    });
    out.bar = bar;
    return out;
}

// A vector: (1, 2, 3)  [1; 2; 3]  1 2 3   (a column, returned as a list)
export function parseVector(text) {
    const s = String(text || "").trim().replace(/^[[(]|[\])]$/g, "");
    if (!s) throw new InputError("The vector is empty.");
    return s.split(/[\s,;]+/).filter(Boolean).map((t) => Q.parse(t));
}

// Several matrices, one step of a row reduction each, separated by a blank
// line, an arrow (->, ~, →) or a line of dashes.
export function parseSteps(text) {
    const blocks = String(text || "").split(/\n\s*\n|->|→|~|\n-{2,}\n/).map((b) => b.trim()).filter(Boolean);
    return blocks.map((b, i) => {
        try {
            return parseMatrix(b);
        } catch (error) {
            // Numbered as checkSteps and the matrix editor number them: the
            // matrix the student started with, then step 1, step 2, ...
            throw new InputError(`${i === 0 ? "The matrix you started with" : `Step ${i}`}: ${error.message}`);
        }
    });
}

// ------------------------------------------------------------- matrices

export const shape = (A) => [A.length, A[0] ? A[0].length : 0];
export const copy = (A) => A.map((row) => row.slice());
export const fromInts = (rows) => rows.map((r) => r.map((x) => Q.of(x)));

export function rref(A) {
    const M = copy(A);
    const [m, n] = shape(M);
    const pivots = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
        let p = r;
        while (p < m && M[p][c].isZero()) p++;
        if (p === m) continue;
        [M[r], M[p]] = [M[p], M[r]];
        const inv = ONE.div(M[r][c]);
        M[r] = M[r].map((x) => x.mul(inv));
        for (let i = 0; i < m; i++) {
            if (i === r || M[i][c].isZero()) continue;
            const f = M[i][c];
            M[i] = M[i].map((x, j) => x.sub(f.mul(M[r][j])));
        }
        pivots.push(c);
        r++;
    }
    return { R: M, pivots, rank: pivots.length };
}

export function equal(A, B) {
    const [m, n] = shape(A), [p, q] = shape(B);
    if (m !== p || n !== q) return false;
    return A.every((row, i) => row.every((x, j) => x.eq(B[i][j])));
}

// Leading entry position of each row (-1 for a zero row).
function leads(A) {
    return A.map((row) => row.findIndex((x) => !x.isZero()));
}

export function isREF(A) {
    const L = leads(A);
    let last = -1, zeroSeen = false;
    for (const l of L) {
        if (l === -1) { zeroSeen = true; continue; }
        if (zeroSeen || l <= last) return false;
        last = l;
    }
    return true;
}

export function isRREF(A) {
    if (!isREF(A)) return false;
    const L = leads(A);
    for (let i = 0; i < A.length; i++) {
        const c = L[i];
        if (c === -1) continue;
        if (!A[i][c].eq(ONE)) return false;
        for (let k = 0; k < A.length; k++) if (k !== i && !A[k][c].isZero()) return false;
    }
    return true;
}

export function mulVec(A, x) {
    return A.map((row) => row.reduce((s, a, j) => s.add(a.mul(x[j])), ZERO));
}

export function mulMat(A, B) {
    const [, n] = shape(A), [, q] = shape(B);
    return A.map((row) => Array.from({ length: q }, (_, j) => row.reduce((s, a, k) => s.add(a.mul(B[k][j])), ZERO)));
}

const vecEqual = (u, v) => u.length === v.length && u.every((x, i) => x.eq(v[i]));
const isZeroVec = (v) => v.every((x) => x.isZero());

// Solutions of A x = b: { consistent, particular, basis } (basis of the
// solutions of A x = 0, one vector per free variable).
export function solve(A, b) {
    const [m, n] = shape(A);
    const aug = A.map((row, i) => [...row, b ? b[i] : ZERO]);
    const { R, pivots } = rref(aug);
    if (pivots.includes(n)) return { consistent: false, pivots: pivots.filter((c) => c < n) };
    const piv = pivots.filter((c) => c < n);
    const free = [];
    for (let c = 0; c < n; c++) if (!piv.includes(c)) free.push(c);
    const particular = Array.from({ length: n }, () => ZERO);
    piv.forEach((c, i) => { particular[c] = R[i][n]; });
    const basis = free.map((f) => {
        const v = Array.from({ length: n }, (_, j) => (j === f ? ONE : ZERO));
        piv.forEach((c, i) => { v[c] = R[i][f].neg(); });
        return v;
    });
    return { consistent: true, particular, basis, pivots: piv, free };
}

// ------------------------------------------------------------ formatting

export function texMatrix(A, bar = A.bar) {
    const [, n] = shape(A);
    if (bar > 0 && bar < n) {
        const spec = "c".repeat(bar) + "|" + "c".repeat(n - bar);
        return `\\left[\\begin{array}{${spec}}` + A.map((r) => r.map((x) => x.tex()).join(" & ")).join(" \\\\ ") + "\\end{array}\\right]";
    }
    return "\\begin{bmatrix}" + A.map((r) => r.map((x) => x.tex()).join(" & ")).join(" \\\\ ") + "\\end{bmatrix}";
}
export const texVector = (v) => "\\begin{bmatrix}" + v.map((x) => x.tex()).join(" \\\\ ") + "\\end{bmatrix}";
export const plainMatrix = (A) => "[" + A.map((r) => r.map(String).join(" ")).join("; ") + "]";
const ordinal = (k) => ["first", "second", "third", "fourth", "fifth", "sixth"][k] || `${k + 1}th`;
const listWords = (xs) => (xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);

// ----------------------------------------------- formulas of transformations
//
// "T(x, y) = (x + 2y, x - y)" or "(x+2y, x-y)" or "x + 2y, x - y".  The
// entries are polynomials in the variables; the map is linear exactly when
// every term has degree 1.

function tokenize(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
        const c = s[i];
        if (/\s/.test(c)) { i++; continue; }
        const num = s.slice(i).match(/^\d+(\.\d+)?/);
        if (num) { out.push({ t: "num", v: Q.parse(num[0]) }); i += num[0].length; continue; }
        const id = s.slice(i).match(/^[A-Za-z]+(_?\d+)?/);
        if (id) { out.push({ t: "id", v: id[0].replace("_", "") }); i += id[0].length; continue; }
        if ("+-*/^()".includes(c)) { out.push({ t: c }); i++; continue; }
        throw new InputError(`I cannot read "${c}" in "${s}".`);
    }
    return out;
}

// Polynomials: Map "x^1*y^2" -> Q
const P = {
    const: (q) => (Q.of(q).isZero() ? new Map() : new Map([["", Q.of(q)]])),
    var: (v) => new Map([[`${v}^1`, ONE]]),
    add(a, b, sign = 1) {
        const out = new Map(a);
        for (const [k, q] of b) {
            const r = (out.get(k) || ZERO)[sign > 0 ? "add" : "sub"](q);
            if (r.isZero()) out.delete(k); else out.set(k, r);
        }
        return out;
    },
    mul(a, b) {
        let out = new Map();
        for (const [k1, q1] of a) for (const [k2, q2] of b) {
            const powers = {};
            for (const part of [k1, k2].join("*").split("*").filter(Boolean)) {
                const [v, e] = part.split("^");
                powers[v] = (powers[v] || 0) + Number(e);
            }
            const key = Object.keys(powers).sort().map((v) => `${v}^${powers[v]}`).join("*");
            out = P.add(out, new Map([[key, q1.mul(q2)]]));
        }
        return out;
    },
    isConst: (a) => [...a.keys()].every((k) => k === ""),
    constValue: (a) => a.get("") || ZERO,
    degree: (k) => (k ? k.split("*").reduce((s, part) => s + Number(part.split("^")[1]), 0) : 0),
};

function parsePolynomial(text, vars) {
    const toks = tokenize(text);
    let i = 0;
    const peek = () => toks[i];
    const take = (t) => (toks[i] && toks[i].t === t ? toks[i++] : null);
    function primary() {
        const tok = toks[i];
        if (!tok) throw new InputError(`"${text}" ends too early.`);
        if (take("(")) {
            const e = expr();
            if (!take(")")) throw new InputError(`A parenthesis is not closed in "${text}".`);
            return e;
        }
        if (tok.t === "num") { i++; return P.const(tok.v); }
        if (tok.t === "id") {
            i++;
            const name = tok.v;
            if (vars.includes(name)) return P.var(name);
            // "xy" as x times y, when both are variables
            if ([...name].every((ch) => vars.includes(ch))) return [...name].map(P.var).reduce(P.mul);
            if (/^(sin|cos|tan|exp|ln|log|sqrt|abs)$/.test(name)) throw new InputError(`${name} is not a polynomial: such a formula is not linear (and the checker only reads polynomials).`);
            throw new InputError(`"${name}" is not one of the variables ${vars.join(", ")}.`);
        }
        throw new InputError(`I cannot read "${text}".`);
    }
    function power() {
        let b = primary();
        while (take("^")) {
            const e = primary();
            if (!P.isConst(e)) throw new InputError("An exponent must be a number.");
            const k = P.constValue(e);
            if (k.d !== 1n || k.n < 0n || k.n > 9n) throw new InputError("Exponents must be whole numbers from 0 to 9.");
            let r = P.const(1);
            for (let j = 0n; j < k.n; j++) r = P.mul(r, b);
            b = r;
        }
        return b;
    }
    function unary() {
        if (take("-")) return P.mul(P.const(-1), unary());
        if (take("+")) return unary();
        return power();
    }
    function term() {
        let a = unary();
        for (;;) {
            if (take("*")) { a = P.mul(a, unary()); continue; }
            if (take("/")) {
                const b = unary();
                if (!P.isConst(b) || P.constValue(b).isZero()) throw new InputError("Only division by a nonzero number is allowed.");
                a = P.mul(a, P.const(ONE.div(P.constValue(b))));
                continue;
            }
            const t = peek();
            if (t && (t.t === "id" || t.t === "num" || t.t === "(")) { a = P.mul(a, power()); continue; }  // 2x, x(y+1)
            return a;
        }
    }
    function expr() {
        let a = term();
        for (;;) {
            if (take("+")) a = P.add(a, term());
            else if (take("-")) a = P.add(a, term(), -1);
            else return a;
        }
    }
    const e = expr();
    if (i < toks.length) throw new InputError(`I cannot read "${text}".`);
    return e;
}

// Remove one pair of outer brackets, only if they enclose everything.
function stripOuter(s) {
    s = s.trim();
    if (!/^[[(]/.test(s)) return s;
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
        if ("([".includes(s[i])) depth++;
        if (")]".includes(s[i])) depth--;
        if (depth === 0) return i === s.length - 1 ? s.slice(1, -1).trim() : s;
    }
    return s;
}

function splitTop(s) {
    const parts = [];
    let depth = 0, cur = "";
    for (const c of s) {
        if ("([{".includes(c)) depth++;
        if (")]}".includes(c)) depth--;
        if ((c === "," || c === ";" || c === "\n") && depth === 0) { parts.push(cur); cur = ""; continue; }
        cur += c;
    }
    parts.push(cur);
    return parts.map((p) => p.trim()).filter(Boolean);
}

const STANDARD_ORDER = ["x", "y", "z", "w", "u", "v", "s", "t", "a", "b", "c", "d"];

export function parseTransformation(text) {
    let s = String(text || "").replace(/[−–]/g, "-").replace(/·|×/g, "*").trim();
    if (!s) throw new InputError("Type the formula of T, for example T(x, y) = (x + 2y, x - y).");
    let vars = null;
    const head = s.match(/^[A-Za-z]\w*\s*[([]\s*([^)\]]*)[)\]]\s*=\s*(.*)$/s);
    if (head) {
        vars = head[1].split(/[\s,;]+/).filter(Boolean).map((v) => v.replace("_", ""));
        s = head[2].trim();
    }
    s = stripOuter(s);
    const parts = splitTop(s);
    if (!vars) {
        const ids = new Set();
        for (const p of parts) for (const tok of tokenize(p)) if (tok.t === "id" && !/^(sin|cos|tan|exp|ln|log|sqrt|abs)$/.test(tok.v)) ids.add(tok.v);
        let names = [...ids];
        // xy, xz: split into letters if every letter is otherwise a name
        const singles = names.filter((v) => v.length === 1);
        names = names.filter((v) => v.length === 1 || !(singles.length && [...v].every((ch) => singles.includes(ch))));
        if (names.some((v) => /^[a-z]\d+$/i.test(v))) {
            names.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
        } else {
            names.sort((a, b) => (STANDARD_ORDER.indexOf(a) + 100 * (STANDARD_ORDER.indexOf(a) < 0)) - (STANDARD_ORDER.indexOf(b) + 100 * (STANDARD_ORDER.indexOf(b) < 0)) || a.localeCompare(b));
        }
        vars = names;
    }
    if (!vars.length) throw new InputError("I found no variables in the formula.");
    const polys = parts.map((p) => parsePolynomial(p, vars));
    const problems = [];
    polys.forEach((poly, i) => {
        for (const [k, q] of poly) {
            const deg = P.degree(k);
            if (deg === 0) problems.push(`entry ${i + 1} has the constant term ${q.toString()}, so T(0) ≠ 0`);
            else if (deg > 1) problems.push(`entry ${i + 1} has the term ${k.replace(/\^1/g, "").replace(/\*/g, "")}, of degree ${deg}`);
        }
    });
    const linear = problems.length === 0;
    const matrix = polys.map((poly) => vars.map((v) => poly.get(`${v}^1`) || ZERO));
    return { vars, entries: polys.length, linear, problems, matrix };
}

// ---------------------------------------------------------------- checks
//
// Each returns { ok, title, lines: [text with \( \) math] }.

// Which elementary row operation (if any) turns B into C.  Returns a short
// description in the book's notation, such as "\\(-3r_1 + r_2\\)".
const rowEqual = (u, v) => u.every((x, j) => x.eq(v[j]));
function multipleOf(u, v) {
    // k with u = k v, or null (v must have a nonzero entry)
    const j = v.findIndex((x) => !x.isZero());
    if (j < 0) return null;
    const k = u[j].div(v[j]);
    return u.every((x, t) => x.eq(v[t].mul(k))) ? k : null;
}
const coef = (k) => (k.eq(ONE) ? "" : k.eq(ONE.neg()) ? "-" : k.tex());
export function describeStep(B, C) {
    const m = B.length;
    const changed = [];
    for (let i = 0; i < m; i++) if (!rowEqual(B[i], C[i])) changed.push(i);
    if (!changed.length) return { kind: "same", text: "no change" };
    if (changed.length === 2) {
        const [i, j] = changed;
        if (rowEqual(C[i], B[j]) && rowEqual(C[j], B[i])) return { kind: "interchange", text: `\\(r_${i + 1} \\leftrightarrow r_${j + 1}\\) (an interchange)` };
    }
    // Each changed row is itself plus a multiple of one unchanged row (the
    // book often writes several such replacements under one arrow).
    const replacement = (i, allowed) => {
        const d = C[i].map((x, t) => x.sub(B[i][t]));
        for (const j of allowed) {
            if (j === i) continue;
            const k = multipleOf(d, B[j]);
            if (k && !k.isZero()) return { j, k };
        }
        return null;
    };
    if (changed.length === 1) {
        const i = changed[0];
        const k = multipleOf(C[i], B[i]);
        if (k && !k.isZero()) return { kind: "scaling", text: `\\(${coef(k)}r_${i + 1}\\) (a scaling)` };
        const r = replacement(i, [...Array(m).keys()]);
        if (r) return { kind: "replacement", text: `\\(${coef(r.k)}r_${r.j + 1} + r_${i + 1}\\) (a replacement)` };
        return { kind: "combined", text: `row ${i + 1} changed in a way that is not a single elementary operation` };
    }
    const unchanged = [...Array(m).keys()].filter((i) => !changed.includes(i));
    const reps = changed.map((i) => [i, replacement(i, unchanged)]);
    if (reps.every(([, r]) => r)) return { kind: "replacements", text: `${reps.map(([i, r]) => `\\(${coef(r.k)}r_${r.j + 1} + r_${i + 1}\\)`).join(", ")} (replacements done together, each using a row that does not change)` };
    return { kind: "combined", text: `${changed.length} rows changed at once, in a way that is not one elementary operation` };
}

// A row reduction checked step by step.  What is checked is that each
// matrix is row equivalent to the one before it (no slip in the
// arithmetic); the operation of each step is named when it is a single
// elementary operation, and otherwise said not to be one.
export function checkSteps(text) {
    const steps = parseSteps(text);
    if (steps.length < 2) throw new InputError("Give at least two matrices: the one you started with and your next step(s), separated by blank lines or ->.");
    const lines = [];
    const [m, n] = shape(steps[0]);
    const named = [];
    for (let k = 1; k < steps.length; k++) {
        if (steps[k].bar !== steps[0].bar) {
            const where = (b) => (b < 0 ? "no bar" : `the bar | before column ${b + 1}`);
            return { ok: false, title: `Step ${k} ${steps[k].bar < 0 ? "drops the bar" : steps[0].bar < 0 ? "adds a bar" : "moves the bar"}`, lines: [`The matrix you started with has ${where(steps[0].bar)}; step ${k} has ${where(steps[k].bar)}. Row operations never move the bar of an augmented matrix: it separates the coefficients from the right-hand sides, so keep it in the same place in every step.`] };
        }
        const [p, q] = shape(steps[k]);
        if (p !== m || q !== n) {
            return { ok: false, title: `Step ${k} has the wrong size`, lines: [`It is ${p} × ${q}; the matrix you started with is ${m} × ${n}. Row operations never change the size.`] };
        }
        if (!equal(rref(steps[k - 1]).R, rref(steps[k]).R)) {
            // The matrix the student started with is not a step: step k is steps[k].
            if (k > 1) lines.push(k === 2 ? "Step 1 is right." : `Steps 1 to ${k - 1} are right.`);
            const before = k === 1 ? "the matrix you started with" : `step ${k - 1}`;
            lines.push(`Step ${k} is not row equivalent to ${before}: no sequence of elementary row operations turns \\(${texMatrix(steps[k - 1])}\\) into \\(${texMatrix(steps[k])}\\). Check the operation you did there.`);
            const diff = rowsThatChanged(steps[k - 1], steps[k]);
            if (diff.length === 1) lines.push(`Only the ${ordinal(diff[0])} row changed. If you added a multiple of another row to it, recompute that row entry by entry.`);
            return { ok: false, title: `There is a mistake in step ${k}`, lines };
        }
        named.push(describeStep(steps[k - 1], steps[k]));
    }
    const last = steps[steps.length - 1];
    const R = rref(steps[0]).R;
    lines.push(steps.length === 2 ? "Your step is row equivalent to the matrix you started with." : `All ${steps.length - 1} steps are right: each is row equivalent to the one before it.`);
    named.forEach((d, i) => lines.push(`Step ${i + 1}: ${d.text}.`));
    if (named.some((d) => d.kind === "combined")) lines.push("A step that is not a single elementary operation is still correct when it is row equivalent to the step before; writing one operation per step makes a slip easier to find.");
    if (isRREF(last)) lines.push(`Your last matrix is in reduced row-echelon form${equal(last, R) ? ", and it is the reduced row-echelon form of the matrix you started with" : ""}.`);
    else if (isREF(last)) lines.push(`Your last matrix is in row-echelon form, not yet reduced. The reduced form is \\(${texMatrix(R, steps[0].bar)}\\).`);
    else lines.push(`Your last matrix is not yet in row-echelon form.`);
    return { ok: true, title: "Your row reduction is correct so far", lines };
}

function rowsThatChanged(A, B) {
    const out = [];
    A.forEach((row, i) => { if (!row.every((x, j) => x.eq(B[i][j]))) out.push(i); });
    return out;
}

export function checkRref(aText, rText) {
    const A = parseMatrix(aText), R = parseMatrix(rText);
    const truth = rref(A).R;
    if (shape(A).join() !== shape(R).join()) return { ok: false, title: "Your matrix has the wrong size", lines: [`\\(A\\) is ${shape(A).join(" × ")}; your answer is ${shape(R).join(" × ")}.`] };
    if (A.bar !== R.bar) return { ok: false, title: "Keep the bar where it is", lines: [A.bar < 0 ? "\\(A\\) has no bar, so its reduced form has none either." : `\\(A\\) is augmented, with the bar before column ${A.bar + 1}; its reduced form keeps the bar in the same place.`] };
    if (equal(R, truth)) return { ok: true, title: "Correct", lines: [`\\(${texMatrix(R, A.bar)}\\) is the reduced row-echelon form of \\(A\\).`] };
    const lines = [];
    if (!isREF(R)) lines.push("Your matrix is not in row-echelon form: the leading entries must move to the right as you go down, with zero rows at the bottom.");
    else if (!isRREF(R)) lines.push("Your matrix is in row-echelon form but not reduced: each leading entry must be 1, with zeros above and below it.");
    if (equal(rref(R).R, truth)) lines.push("It is row equivalent to \\(A\\), so your row operations are right; finish reducing it.");
    else {
        const rows = rowsThatChanged(truth, R);
        lines.push(`It is not row equivalent to \\(A\\), so an arithmetic slip happened along the way. ${rows.length ? `Compare the ${listWords(rows.map(ordinal))} row${rows.length > 1 ? "s" : ""}.` : ""}`);
    }
    return { ok: false, title: "Not quite", lines };
}

export function checkProduct(aText, xText, yText) {
    const A = parseMatrix(aText), x = parseVector(xText), y = parseVector(yText);
    const [m, n] = shape(A);
    if (x.length !== n) return { ok: false, title: "The sizes do not fit", lines: [`\\(A\\) has ${n} columns, so \\(\\vec{x}\\) needs ${n} entries; it has ${x.length}.`] };
    const truth = mulVec(A, x);
    if (y.length !== m) return { ok: false, title: "Your answer has the wrong number of entries", lines: [`\\(A\\vec{x}\\) has one entry for each of the ${m} rows of \\(A\\).`] };
    if (vecEqual(truth, y)) return { ok: true, title: "Correct", lines: [`\\(A\\vec{x} = ${texVector(truth)}\\).`] };
    const wrong = y.map((v, i) => (v.eq(truth[i]) ? -1 : i)).filter((i) => i >= 0);
    return { ok: false, title: "Not quite", lines: [`Entr${wrong.length > 1 ? "ies" : "y"} ${listWords(wrong.map((i) => String(i + 1)))} ${wrong.length > 1 ? "are" : "is"} off. Entry \\(i\\) of \\(A\\vec{x}\\) is row \\(i\\) of \\(A\\) times \\(\\vec{x}\\), entry by entry, added up; or use the columns (Definition 2.13).`] };
}

// The student's solution of A x = b: one vector, or a general solution
// given as a particular vector and direction vectors.
export function checkSolution(augText, pText, dirsText) {
    const M = parseMatrix(augText);
    const [, cols] = shape(M);
    const bar = M.bar > 0 ? M.bar : cols - 1;
    const A = M.map((r) => r.slice(0, bar)), b = M.map((r) => r[bar]);
    if (M.map((r) => r.length - bar).some((k) => k !== 1)) throw new InputError("Give the augmented matrix [A | b] with one column after the bar (or the last column is b).");
    const n = bar;
    const sol = solve(A, b);
    const lines = [];
    const dirs = String(dirsText || "").trim() ? String(dirsText).split(/\n|;\s*(?=[[(])/).map((t) => t.trim()).filter(Boolean).map(parseVector) : [];
    if (!String(pText || "").trim()) {
        if (!sol.consistent) return { ok: true, title: "The system has no solution", lines: ["Row reduction gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\) (Remark 1.44). If that is your answer, it is right."] };
        throw new InputError("Give your solution vector (or leave it empty if you think there is no solution).");
    }
    const p = parseVector(pText);
    if (p.length !== n) throw new InputError(`A solution needs ${n} entries, one for each column of \\(A\\).`);
    if (!sol.consistent) return { ok: false, title: "This system has no solution", lines: ["Row reduction gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\), so no vector solves it. Check your row reduction."] };
    const Ap = mulVec(A, p);
    if (!vecEqual(Ap, b)) {
        lines.push(`Your vector does not solve the system: \\(A${texVector(p)} = ${texVector(Ap)}\\), not \\(${texVector(b)}\\).`);
        return { ok: false, title: "Not a solution", lines };
    }
    lines.push(`Your vector solves the system: \\(A\\vec{p} = \\vec{b}\\).`);
    const k = sol.basis.length;
    if (!dirs.length) {
        if (k === 0) return { ok: true, title: "Correct", lines: [...lines, "It is the only solution: every column of \\(A\\) has a pivot."] };
        lines.push(`But it is one of infinitely many: there ${k === 1 ? "is 1 free variable" : `are ${k} free variables`}. The general solution is \\(\\vec{p}\\) plus every solution of \\(A\\vec{x} = \\vec{0}\\) (Theorem 2.25).`);
        return { ok: true, title: "A correct particular solution", lines };
    }
    for (const [i, v] of dirs.entries()) {
        if (v.length !== n) throw new InputError(`Direction ${i + 1} needs ${n} entries.`);
        if (!isZeroVec(mulVec(A, v))) return { ok: false, title: "A direction vector is wrong", lines: [...lines, `Direction ${i + 1} is not a solution of \\(A\\vec{x} = \\vec{0}\\): \\(A${texVector(v)} = ${texVector(mulVec(A, v))}\\).`] };
    }
    const rank = rref(dirs.map((v) => v.slice())).rank;
    if (dirs.length !== k || rank !== k) {
        return { ok: false, title: "Not the whole solution set", lines: [...lines, `Each direction solves \\(A\\vec{x} = \\vec{0}\\), but the general solution needs ${k} independent direction${k === 1 ? "" : "s"}, one for each free variable; you gave ${dirs.length}${rank < dirs.length ? " (and they are dependent)" : ""}.`] };
    }
    return { ok: true, title: "Correct", lines: [...lines, `Your directions span all the solutions of \\(A\\vec{x} = \\vec{0}\\), so \\(\\vec{p} + \\operatorname{Span}\\{\\ldots\\}\\) is the whole solution set.`] };
}

export function checkMatrixOfT(formula, mText) {
    const T = parseTransformation(formula);
    const lines = [];
    if (!T.linear) {
        return { ok: false, title: "T is not linear, so it has no matrix", lines: [`In your formula, ${listWords(T.problems)}. A matrix transformation has neither (Theorem 3.14 and Theorem 3.12).`] };
    }
    const truth = T.matrix;
    lines.push(`With the variables in the order ${T.vars.join(", ")}: \\(T(\\vec{e}_1), \\ldots\\) are the columns.`);
    if (!String(mText || "").trim()) return { ok: "info", title: "The matrix of T (you gave no answer, so nothing was checked)", lines: [...lines, `\\(A = ${texMatrix(truth)}\\).`] };
    const M = parseMatrix(mText);
    if (equal(M, truth)) return { ok: true, title: "Correct", lines: [`\\(${texMatrix(M)}\\vec{x}\\) gives back your formula for every \\(\\vec{x}\\).`] };
    const [m, n] = shape(truth);
    if (shape(M).join() === [n, m].join() && equal(M, transpose(truth))) return { ok: false, title: "Rows and columns are switched", lines: [`You wrote the images of \\(\\vec{e}_1, \\vec{e}_2, \\ldots\\) as rows. They are the columns (Theorem 3.15): \\(A = ${texMatrix(truth)}\\).`] };
    if (shape(M).join() !== [m, n].join()) return { ok: false, title: "The size is wrong", lines: [`\\(T\\) goes from \\(\\mathbb{R}^${n}\\) to \\(\\mathbb{R}^${m}\\), so its matrix is ${m} × ${n}.`] };
    const wrongCols = [];
    for (let j = 0; j < n; j++) if (!truth.every((row, i) => row[j].eq(M[i][j]))) wrongCols.push(j);
    return { ok: false, title: "Not quite", lines: [`Column${wrongCols.length > 1 ? "s" : ""} ${listWords(wrongCols.map((j) => String(j + 1)))} should be \\(T(\\vec{e}_{${wrongCols[0] + 1}})${wrongCols.length > 1 ? ", \\ldots" : ""}\\): put \\(${T.vars[wrongCols[0]]} = 1\\) and the other variables \\(= 0\\) in the formula.`] };
}

export const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));

export function analyze(A) {
    const [m, n] = shape(A);
    const { R, pivots, rank } = rref(A);
    return {
        m, n, R, pivots, rank,
        oneToOne: rank === n,
        onto: rank === m,
        nullBasis: solve(A, null).basis,
    };
}

export function checkOneToOneOnto(aText, claimOneToOne, claimOnto) {
    const A = parseMatrix(aText);
    const asked = (c) => c !== null && c !== undefined;
    // Nothing to check without an answer, and the analysis would give it away.
    if (!asked(claimOneToOne) && !asked(claimOnto)) {
        return { ok: "info", title: "Answer at least one of the two questions", lines: ["Choose Yes or No for one-to-one, for onto, or for both, then check.", "To see the properties of \\(T\\) described without answering, use Explore your own matrix in Help me visualize."] };
    }
    const a = analyze(A);
    const lines = [];
    let ok = true;
    const cols = `${a.rank} pivot${a.rank === 1 ? "" : "s"}`;
    lines.push(`The reduced form is \\(${texMatrix(a.R)}\\): ${cols}, in column${a.pivots.length === 1 ? "" : "s"} ${listWords(a.pivots.map((c) => String(c + 1))) || "none"}.`);
    if (claimOneToOne !== null && claimOneToOne !== undefined) {
        const right = claimOneToOne === a.oneToOne;
        ok = ok && right;
        lines.push(`${right ? "✓" : "✗"} One-to-one: ${a.oneToOne ? "yes, every column has a pivot (Theorem 3.22)" : `no, ${a.n - a.rank} column${a.n - a.rank === 1 ? " has" : "s have"} no pivot, so \\(A\\vec{x} = \\vec{0}\\) has a nontrivial solution, such as \\(${texVector(a.nullBasis[0])}\\)`}.`);
    }
    if (claimOnto !== null && claimOnto !== undefined) {
        const right = claimOnto === a.onto;
        ok = ok && right;
        lines.push(`${right ? "✓" : "✗"} Onto: ${a.onto ? "yes, every row has a pivot" : `no, only ${a.rank} of the ${a.m} rows have a pivot, so some \\(\\vec{b}\\) is not an output`}.`);
    }
    return { ok, title: ok ? "Correct" : "Not quite", lines };
}

export function checkEigen(aText, vText, lText) {
    const A = parseMatrix(aText), v = parseVector(vText), l = Q.parse(lText);
    const [m, n] = shape(A);
    if (m !== n) return { ok: false, title: "A must be square", lines: ["Eigenvectors are defined for square matrices."] };
    if (v.length !== n) throw new InputError(`\\(\\vec{v}\\) needs ${n} entries.`);
    if (isZeroVec(v)) return { ok: false, title: "Not an eigenvector", lines: ["An eigenvector is nonzero by definition."] };
    const Av = mulVec(A, v), lv = v.map((x) => x.mul(l));
    if (vecEqual(Av, lv)) return { ok: true, title: "Correct", lines: [`\\(A\\vec{v} = ${texVector(Av)} = ${l.tex()}\\,\\vec{v}\\).`] };
    const ratio = Av.every((x, i) => (v[i].isZero() ? x.isZero() : true)) ? (() => {
        const i = v.findIndex((x) => !x.isZero());
        const r = Av[i].div(v[i]);
        return vecEqual(Av, v.map((x) => x.mul(r))) ? r : null;
    })() : null;
    return { ok: false, title: "Not quite", lines: [`\\(A\\vec{v} = ${texVector(Av)}\\), which is not \\(${l.tex()}\\,\\vec{v}\\).${ratio ? ` It is \\(${ratio.tex()}\\,\\vec{v}\\): \\(\\vec{v}\\) is an eigenvector for \\(\\lambda = ${ratio.tex()}\\).` : " It is not a multiple of \\(\\vec{v}\\), so \\(\\vec{v}\\) is not an eigenvector."}`] };
}

// --------------------------------------------------- claims and counterexamples
//
// "Every m x n matrix A gives a T(x) = Ax that is ..."  The engine decides
// the claim from the pivot counts and gives a counterexample when it fails.

export function testClaim(m, n, property, negate) {
    m = Number(m); n = Number(n);
    const zero = Array.from({ length: m }, () => Array.from({ length: n }, () => ZERO));
    const full = Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
    const has = (A) => {
        const a = analyze(A);
        return property === "one-to-one" ? a.oneToOne : property === "onto" ? a.onto : a.oneToOne && a.onto;
    };
    const name = { "one-to-one": "one-to-one", onto: "onto", both: "one-to-one and onto" }[property];
    const claim = `Every \\(${m} \\times ${n}\\) matrix \\(A\\) gives a transformation \\(T(\\vec{x}) = A\\vec{x}\\) that is ${negate ? "not " : ""}${name}.`;
    // Some m x n matrix has the property iff the full-rank one does.
    const possible = has(full);
    if (!negate) {
        // The zero matrix has none of the properties (m, n >= 1).
        return { claim, holds: false, counterexample: zero, why: `The zero matrix has no pivots, so it is not ${name}.` };
    }
    if (possible) {
        return { claim, holds: false, counterexample: full, why: `This matrix has a pivot in ${property === "onto" ? "every row" : property === "one-to-one" ? "every column" : "every row and every column"}, so it is ${name}.` };
    }
    const reason = property === "one-to-one" || (property === "both" && n > m)
        ? `A matrix with more columns than rows (${n} > ${m}) cannot have a pivot in every column (Remark 3.30).`
        : `A matrix with more rows than columns (${m} > ${n}) cannot have a pivot in every row (Remark 3.39).`;
    return { claim, holds: true, counterexample: null, why: `True. ${reason}` };
}

// -------------------------------------------------------- practice problems
//
// Randomized Chapter 3 problems, each with a checker built on the engine
// and a worked answer.  A problem is { kind, prompt (with math), inputs:
// [{name, label, type: "matrix" | "vector" | "yesno"}], check(answers),
// solution (lines) }.

function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];
const randInt = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function randomMatrix(r, m, n, lo = -3, hi = 3) {
    for (;;) {
        const A = Array.from({ length: m }, () => Array.from({ length: n }, () => Q.of(randInt(r, lo, hi))));
        if (A.some((row) => row.some((x) => !x.isZero()))) return A;
    }
}

// A random m x n integer matrix of the given rank (small entries).
function matrixOfRank(r, m, n, rank) {
    for (let tries = 0; tries < 200; tries++) {
        const B = randomMatrix(r, m, rank, -2, 2), C = randomMatrix(r, rank, n, -2, 2);
        const A = mulMat(B, C);
        if (rref(A).rank === rank && A.every((row) => row.every((x) => Math.abs(x.toNumber()) <= 9))) return A;
    }
    return null;
}

const VARS = ["x", "y", "z"];
function formulaTex(A) {
    const [m, n] = shape(A);
    const entry = (row) => {
        let s = "";
        row.forEach((q, j) => {
            if (q.isZero()) return;
            const abs = q.n < 0n ? q.neg() : q;
            const coef = abs.eq(ONE) ? "" : abs.tex();
            s += (s ? (q.n < 0n ? " - " : " + ") : (q.n < 0n ? "-" : "")) + coef + VARS[j];
        });
        return s || "0";
    };
    return `T\\begin{bmatrix} ${VARS.slice(0, n).join(" \\\\ ")} \\end{bmatrix} = \\begin{bmatrix} ${A.map(entry).join(" \\\\ ")} \\end{bmatrix}`;
}

const sameMatrix = (A, text) => {
    const M = parseMatrix(text);
    return equal(M, A);
};

export const PRACTICE_KINDS = {
    "matrix-of-T": "Find the matrix of a linear transformation",
    "image": "Compute an image T(x)",
    "one-to-one-onto": "Decide one-to-one and onto",
    "linear-or-not": "Linear or not?",
    "special": "Matrices of rotations, reflections, projections and shears",
    "in-range": "Is a vector in the range?",
};

export function makeProblem(kind, seed = Date.now()) {
    const r = rng(seed);
    if (kind === "matrix-of-T") {
        const m = randInt(r, 2, 3), n = randInt(r, 2, 3);
        const A = randomMatrix(r, m, n);
        return {
            kind, seed,
            prompt: `Let \\(T : \\mathbb{R}^${n} \\to \\mathbb{R}^${m}\\) be the linear transformation \\[${formulaTex(A)}.\\] Find the matrix \\(A\\) of \\(T\\).`,
            inputs: [{ name: "A", label: `Your matrix (${m} rows): rows separated by ; as in [1 2; 3 4]`, type: "matrix", rows: m, cols: n }],
            check: (ans) => (sameMatrix(A, ans.A) ? [true, "Correct."] : [false, `Not quite. The columns are \\(T(\\vec{e}_1), \\ldots, T(\\vec{e}_${n})\\): put one variable equal to 1 and the others equal to 0.`]),
            solution: [`\\(T(\\vec{e}_j)\\) is the \\(j\\)th column (Theorem 3.15): \\(A = ${texMatrix(A)}\\).`],
            answer: { A: plainMatrix(A) },
            related: "eg-matrix-of-linear-transformation",
        };
    }
    if (kind === "image") {
        const m = randInt(r, 2, 3), n = randInt(r, 2, 3);
        const A = randomMatrix(r, m, n), x = Array.from({ length: n }, () => Q.of(randInt(r, -3, 3)));
        const y = mulVec(A, x);
        return {
            kind, seed,
            prompt: `Let \\(T(\\vec{x}) = A\\vec{x}\\) with \\(A = ${texMatrix(A)}\\). Compute \\(T${texVector(x)}\\).`,
            inputs: [{ name: "y", label: `Your vector (${m} entries), as in (1, 2${m === 3 ? ", 3" : ""})`, type: "vector" }],
            check: (ans) => (vecEqual(parseVector(ans.y), y) ? [true, "Correct."] : [false, "Not quite. \\(A\\vec{x}\\) is the combination of the columns of \\(A\\) with the entries of \\(\\vec{x}\\) as weights (Definition 2.13)."]),
            solution: [`\\(A\\vec{x} = ${x.map((xi, j) => `${xi.n < 0n ? "(" + xi.tex() + ")" : xi.tex()}${texVector(A.map((row) => row[j]))}`).join(" + ")} = ${texVector(y)}\\).`],
            answer: { y: y.join(", ") },
            related: "eg-transformation-by-multiplication",
        };
    }
    if (kind === "one-to-one-onto") {
        const [m, n] = pick(r, [[2, 2], [2, 3], [3, 2], [3, 3], [2, 3], [3, 2]]);
        const rank = randInt(r, 1, Math.min(m, n));
        const A = matrixOfRank(r, m, n, rank) || randomMatrix(r, m, n);
        const a = analyze(A);
        return {
            kind, seed,
            prompt: `Let \\(T(\\vec{x}) = A\\vec{x}\\) with \\(A = ${texMatrix(A)}\\). Is \\(T\\) one-to-one? Is it onto?`,
            inputs: [{ name: "one", label: "One-to-one?", type: "yesno" }, { name: "onto", label: "Onto?", type: "yesno" }],
            check: (ans) => {
                const right1 = (ans.one === "yes") === a.oneToOne, right2 = (ans.onto === "yes") === a.onto;
                return [right1 && right2, right1 && right2 ? "Correct." : `${right1 ? "One-to-one is right" : "Look again at one-to-one: count the columns with a pivot"}; ${right2 ? "onto is right" : "look again at onto: count the rows with a pivot"}.`];
            },
            solution: [`The reduced form is \\(${texMatrix(a.R)}\\), with ${a.rank} pivot${a.rank === 1 ? "" : "s"}.`,
                `One-to-one: ${a.oneToOne ? "yes, a pivot in every column" : "no, a column without a pivot"}. Onto: ${a.onto ? "yes, a pivot in every row" : "no, a row without a pivot"}.`],
            answer: { one: a.oneToOne ? "yes" : "no", onto: a.onto ? "yes" : "no" },
            related: "eg-neither-injective-nor-surjective",
        };
    }
    if (kind === "linear-or-not") {
        const n = 2, m = 2;
        const A = randomMatrix(r, m, n);
        const twist = pick(r, ["none", "none", "constant", "square", "product"]);
        const rows = A.map((row) => row.slice());
        let extra = ["", ""];
        const at = randInt(r, 0, 1);
        if (twist === "constant") extra[at] = ` + ${randInt(r, 1, 4)}`;
        if (twist === "square") extra[at] = ` + ${pick(r, ["x^2", "y^2"])}`;
        if (twist === "product") extra[at] = " + xy";
        const entry = (row, k) => {
            let s = "";
            row.forEach((q, j) => {
                if (q.isZero()) return;
                const abs = q.n < 0n ? q.neg() : q;
                s += (s ? (q.n < 0n ? " - " : " + ") : (q.n < 0n ? "-" : "")) + (abs.eq(ONE) ? "" : abs.tex()) + VARS[j];
            });
            return (s || "0") + extra[k];
        };
        const formula = `T\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} ${rows.map(entry).join(" \\\\ ")} \\end{bmatrix}`;
        const linear = twist === "none";
        return {
            kind, seed,
            prompt: `Is the transformation \\[${formula}\\] linear? If it is, give its matrix.`,
            inputs: [{ name: "lin", label: "Linear?", type: "yesno" }, { name: "A", label: "Its matrix, if linear (leave empty if not)", type: "matrix", optional: true, rows: 2, cols: 2 }],
            check: (ans) => {
                if ((ans.lin === "yes") !== linear) return [false, linear ? "Not quite: every entry is a combination of x and y with constant coefficients, so T is a matrix transformation." : "Not quite: look for a constant term, a square or a product. Try T(0) or T(2x)."];
                if (!linear) return [true, `Correct. ${twist === "constant" ? "T(0) ≠ 0" : "Doubling the input does not double the output"}, so T is not linear.`];
                if (!String(ans.A || "").trim()) return [false, "Right, it is linear. Now give its matrix."];
                return sameMatrix(A, ans.A) ? [true, "Correct."] : [false, "It is linear, but the matrix is not right: its columns are T(e₁) and T(e₂)."];
            },
            solution: [linear ? `Linear: \\(T(\\vec{x}) = ${texMatrix(A)}\\vec{x}\\) (Theorem 3.14).` : `Not linear: the ${twist === "constant" ? "constant term moves the origin, \\(T(\\vec{0}) \\neq \\vec{0}\\)" : "term of degree 2 breaks \\(T(2\\vec{x}) = 2T(\\vec{x})\\)"} (Theorem 3.12).`],
            answer: { lin: linear ? "yes" : "no", A: linear ? plainMatrix(A) : "" },
            related: "eg-linear-or-not",
        };
    }
    if (kind === "special") {
        const which = pick(r, ["rot90", "rot180", "rot270", "refx", "refy", "refyx", "refymx", "projx", "projy", "vshear", "hshear"]);
        const k = pick(r, [-3, -2, -1, 1, 2, 3]);
        const table = {
            rot90: ["the counterclockwise rotation through \\(\\frac{\\pi}{2}\\)", [[0, -1], [1, 0]], "eg-rotation-quarter-turn"],
            rot180: ["the rotation through \\(\\pi\\)", [[-1, 0], [0, -1]], "eg-reflection-origin"],
            rot270: ["the counterclockwise rotation through \\(\\frac{3\\pi}{2}\\)", [[0, 1], [-1, 0]], "eg-rotation-quarter-turn"],
            refx: ["the reflection in the \\(x\\)-axis", [[1, 0], [0, -1]], "eg-reflection-x-axis"],
            refy: ["the reflection in the \\(y\\)-axis", [[-1, 0], [0, 1]], "eg-reflection-x-axis"],
            refyx: ["the reflection in the line \\(y = x\\)", [[0, 1], [1, 0]], "eg-reflection-x-axis"],
            refymx: ["the reflection in the line \\(y = -x\\)", [[0, -1], [-1, 0]], "eg-reflection-y-mx"],
            projx: ["the projection into the \\(x\\)-axis", [[1, 0], [0, 0]], "eg-projection-x-axis"],
            projy: ["the projection into the \\(y\\)-axis", [[0, 0], [0, 1]], "eg-projection-x-axis"],
            vshear: [`the vertical shear with \\(T(\\vec{e}_1) = \\begin{bmatrix} 1 \\\\ ${k} \\end{bmatrix}\\), \\(T(\\vec{e}_2) = \\vec{e}_2\\)`, [[1, 0], [k, 1]], "eg-vertical-shear"],
            hshear: [`the horizontal shear with \\(T(\\vec{e}_1) = \\vec{e}_1\\), \\(T(\\vec{e}_2) = \\begin{bmatrix} ${k} \\\\ 1 \\end{bmatrix}\\)`, [[1, k], [0, 1]], "eg-horizontal-shear"],
        };
        const [name, ints, related] = table[which];
        const family = which.startsWith("rot") ? "rotation" : which.startsWith("ref") ? "reflection" : which.startsWith("proj") ? "projection" : "shear";
        const A = fromInts(ints);
        const x = [Q.of(randInt(r, -3, 3) || 1), Q.of(randInt(r, -3, 3) || 2)];
        const y = mulVec(A, x);
        return {
            kind, seed,
            prompt: `Let \\(T : \\mathbb{R}^2 \\to \\mathbb{R}^2\\) be ${name}. Find its matrix \\(A\\), and compute \\(T${texVector(x)}\\).`,
            inputs: [{ name: "A", label: "Your matrix, as in [1 2; 3 4]", type: "matrix", rows: 2, cols: 2 }, { name: "y", label: "The image, as in (1, 2)", type: "vector" }],
            check: (ans) => {
                const okA = sameMatrix(A, ans.A), okY = vecEqual(parseVector(ans.y), y);
                return [okA && okY, okA && okY ? "Correct." : `${okA ? "The matrix is right" : "The matrix is not right: find where e₁ and e₂ go, and use them as columns"}; ${okY ? "the image is right" : "the image is not right"}.`];
            },
            solution: [`The columns are \\(T(\\vec{e}_1)\\) and \\(T(\\vec{e}_2)\\): \\(A = ${texMatrix(A)}\\), and \\(T${texVector(x)} = ${texVector(y)}\\).`],
            answer: { A: plainMatrix(A), y: y.join(", ") },
            related, family,
        };
    }
    if (kind === "in-range") {
        const [m, n] = pick(r, [[3, 2], [2, 2], [3, 3]]);
        const rank = Math.min(m, n) - (r() < 0.5 && Math.min(m, n) > 1 ? 1 : 0);
        const A = matrixOfRank(r, m, n, rank) || randomMatrix(r, m, n);
        const inside = r() < 0.5;
        let b;
        for (let t = 0; t < 50; t++) {
            if (inside) {
                const x = Array.from({ length: n }, () => Q.of(randInt(r, -2, 2)));
                b = mulVec(A, x);
            } else {
                b = Array.from({ length: m }, () => Q.of(randInt(r, -4, 4)));
            }
            if (solve(A, b).consistent === inside && !isZeroVec(b)) break;
        }
        const sol = solve(A, b);
        return {
            kind, seed,
            prompt: `Let \\(T(\\vec{x}) = A\\vec{x}\\) with \\(A = ${texMatrix(A)}\\). Is \\(\\vec{b} = ${texVector(b)}\\) in the range of \\(T\\)? If it is, give an \\(\\vec{x}\\) with \\(T(\\vec{x}) = \\vec{b}\\).`,
            inputs: [{ name: "inr", label: "In the range?", type: "yesno" }, { name: "x", label: `An input x (${n} entries), if it is`, type: "vector", optional: true }],
            check: (ans) => {
                if ((ans.inr === "yes") !== sol.consistent) return [false, sol.consistent ? "Not quite: the system A x = b is consistent." : "Not quite: row reducing [A | b] gives a row [0 … 0 | d] with d ≠ 0."];
                if (!sol.consistent) return [true, "Correct: A x = b is inconsistent."];
                if (!String(ans.x || "").trim()) return [false, "Right, it is in the range. Now give an input x."];
                const x = parseVector(ans.x);
                return x.length === n && vecEqual(mulVec(A, x), b) ? [true, "Correct."] : [false, "It is in the range, but your x does not give b: check A x."];
            },
            solution: sol.consistent
                ? [`Row reducing \\(\\left[\\,A \\mid \\vec{b}\\,\\right]\\) gives a consistent system; one input is \\(${texVector(sol.particular)}\\)${sol.basis.length ? ", and adding any solution of \\(A\\vec{x} = \\vec{0}\\) gives others" : ""}.`]
                : ["Row reducing \\(\\left[\\,A \\mid \\vec{b}\\,\\right]\\) gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\), so \\(\\vec{b}\\) is not in the range."],
            answer: { inr: sol.consistent ? "yes" : "no", x: sol.consistent ? sol.particular.join(", ") : "" },
            related: "eg-attainable-outputs",
        };
    }
    throw new Error(`unknown kind ${kind}`);
}

// A matrix as the explorer's address parameter: rows by ":", entries by ",".
export function explorerParam(A) {
    return A.map((row) => row.map((q) => (q.d === 1n ? String(q.n) : String(+q.toNumber().toFixed(4)))).join(",")).join(":");
}

// A sentence describing T(x) = Ax, for a reader who cannot see the picture.
export function describeTransformation(A) {
    const a = analyze(A);
    const range = a.rank === 0 ? "only the zero vector" : a.rank === a.m ? `all of \\(\\mathbb{R}^${a.m}\\)` : a.rank === 1 ? `a line through the origin in \\(\\mathbb{R}^${a.m}\\)` : `a plane through the origin in \\(\\mathbb{R}^${a.m}\\)`;
    const zeroSet = a.n - a.rank === 0 ? "only \\(\\vec{0}\\)" : a.n - a.rank === 1 ? "a line of inputs" : a.n - a.rank === 2 ? "a plane of inputs" : `a ${a.n - a.rank}-parameter family of inputs`;
    return [
        `\\(T(\\vec{x}) = A\\vec{x}\\) goes from \\(\\mathbb{R}^${a.n}\\) to \\(\\mathbb{R}^${a.m}\\). \\(A\\) has ${a.rank} pivot${a.rank === 1 ? "" : "s"}.`,
        `Its range is ${range}; it is ${a.onto ? "" : "not "}onto.`,
        `The inputs sent to \\(\\vec{0}\\) form ${zeroSet}; it is ${a.oneToOne ? "" : "not "}one-to-one.`,
    ];
}
