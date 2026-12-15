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
        this.kind = "format";
    }
}

// The problem itself cannot be checked as given, whatever the answer: sizes
// that do not fit (a matrix with 3 columns times a vector with 2 entries),
// a matrix that must be square and is not, vectors that are not a basis, a
// transition matrix that is not stochastic.  Not the student's answer, so
// not a mathematical mistake, and not counted.  (It is an InputError, so
// everything that does not count an InputError does not count it either.)
export class ProblemError extends InputError {
    constructor(message) {
        super(message);
        this.kind = "problem";
    }
}

// An error in the companion itself (a bug), never shown as a verdict on the
// student's work and never counted.
export class CompanionError extends InputError {
    constructor(message, cause) {
        super(message);
        this.kind = "internal";
        this.cause = cause;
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
        if (row.length !== n) throw new InputError(`Row ${i + 1} has ${entries(row.length)}; row 1 has ${entries(n)}.`);
    });
    out.bar = bar;
    return out;
}

// A vector: (1, 2, 3)  [1; 2; 3]  1 2 3   (a column, returned as a list)
export function parseVector(text) {
    const s = String(text || "").trim().replace(/^[[(]|[\])]$/g, "").trim();
    if (!s) throw new InputError("The vector is empty.");
    // With commas, an entry sits between two commas: nothing there is a slip
    // in the typing, not a shorter vector, so it is a format problem (as a
    // missing entry of a matrix is), never a wrong answer of another size.
    if (s.includes(",")) {
        const parts = s.split(",").map((t) => t.trim());
        const k = parts.findIndex((t) => !t);
        if (k >= 0) {
            throw new InputError(k === parts.length - 1
                ? "The vector ends with a comma: an entry is missing after it."
                : `Entry ${k + 1} of the vector is empty: there is nothing between two commas.`);
        }
    }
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

// Sizes are checked before any arithmetic: an operation on sizes that do
// not fit stops with a ProblemError and a message saying what does not fit,
// never truncates, pads, or ignores an entry, and never ends in a JavaScript
// error.  Every check validates the sizes of the student's answer itself
// first, so that a wrong size is reported as a mistake; these are the
// safety net under them.
const entries = (k) => `${k} entr${k === 1 ? "y" : "ies"}`;
const isQ = (x) => x instanceof Q;

// The size [m, n] of a matrix: at least one row, all rows of one length,
// at least one entry, every entry a number.
export function sizeOf(A, name = "The matrix") {
    if (!Array.isArray(A) || !A.length) throw new ProblemError(`${name} has no rows.`);
    const n = Array.isArray(A[0]) ? A[0].length : 0;
    if (!n) throw new ProblemError(`${name} has an empty row.`);
    A.forEach((row, i) => {
        if (!Array.isArray(row) || row.length !== n) throw new ProblemError(`${name} is not rectangular: row ${i + 1} has ${entries(Array.isArray(row) ? row.length : 0)} and row 1 has ${entries(n)}.`);
        if (!row.every(isQ)) throw new ProblemError(`${name} has an entry that is not a number (row ${i + 1}).`);
    });
    return [A.length, n];
}

// A vector: at least one entry, every entry a number.
export function lengthOf(v, name = "The vector") {
    if (!Array.isArray(v) || !v.length) throw new ProblemError(`${name} has no entries.`);
    if (!v.every(isQ)) throw new ProblemError(`${name} has an entry that is not a number.`);
    return v.length;
}

function sameLength(u, v, what) {
    const p = lengthOf(u), q = lengthOf(v);
    if (p !== q) throw new ProblemError(`${what} needs two vectors with the same number of entries; one has ${p} and the other ${q}.`);
    return p;
}

export const fromInts = (rows) => {
    const A = rows.map((r) => r.map((x) => Q.of(x)));
    sizeOf(A);
    return A;
};

export function rref(A) {
    const M = copy(A);
    const [m, n] = sizeOf(M);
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

// Two matrices are equal when they have the same size and the same entries
// (matrices of different sizes are never equal; nothing is compared past
// the end of a row).
export function equal(A, B) {
    const [m, n] = sizeOf(A), [p, q] = sizeOf(B);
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
    const [, n] = sizeOf(A);
    const k = lengthOf(x);
    if (k !== n) throw new ProblemError(`The sizes do not fit: a matrix with ${n} column${n === 1 ? "" : "s"} multiplies vectors with ${entries(n)}, and this vector has ${entries(k)}.`);
    return A.map((row) => row.reduce((s, a, j) => s.add(a.mul(x[j])), ZERO));
}

export function mulMat(A, B) {
    const [, n] = sizeOf(A), [p, q] = sizeOf(B);
    if (n !== p) throw new ProblemError(`The sizes do not fit: a matrix with ${n} column${n === 1 ? "" : "s"} times a matrix with ${p} row${p === 1 ? "" : "s"} (the inner sizes must match).`);
    return A.map((row) => Array.from({ length: q }, (_, j) => row.reduce((s, a, k) => s.add(a.mul(B[k][j])), ZERO)));
}

// Vectors of different lengths are never equal.
const vecEqual = (u, v) => u.length === v.length && u.every((x, i) => x.eq(v[i]));
const isZeroVec = (v) => lengthOf(v) > 0 && v.every((x) => x.isZero());

// Solutions of A x = b: { consistent, particular, basis } (basis of the
// solutions of A x = 0, one vector per free variable).  b, when given, has
// one entry for each row of A.
export function solve(A, b) {
    const [m, n] = sizeOf(A);
    if (b) {
        const k = lengthOf(b, "The right-hand side");
        if (k !== m) throw new ProblemError(`The sizes do not fit: the right-hand side needs ${entries(m)}, one for each row of the matrix; it has ${k}.`);
    }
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
// The size of a matrix as it is typeset: \\(2 \\times 3\\).
const sizeTex = (A) => `\\(${shape(A).join(" \\times ")}\\)`;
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

// The variables a formula declares in its head, in the order written:
// ["x", "y"] for "T(x, y) = ...", and null for a formula without a head.
export function declaredVariables(text) {
    const head = String(text || "").trim().match(/^[A-Za-z]\w*\s*[([]\s*([^)\]]*)[)\]]\s*=/s);
    return head ? head[1].split(/[\s,;]+/).filter(Boolean).map((v) => v.replace("_", "")) : null;
}

export function parseTransformation(text) {
    let s = String(text || "").replace(/[−–]/g, "-").replace(/·|×/g, "*").trim();
    if (!s) throw new InputError("Type the formula of \\(T\\), for example T(x, y) = (x + 2y, x - y).");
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
            if (deg === 0) problems.push(`entry ${i + 1} has the constant term \\(${q.tex()}\\), so \\(T(\\vec{0}) \\neq \\vec{0}\\)`);
            else if (deg > 1) problems.push(`entry ${i + 1} has the term \\(${k.replace(/\^1/g, "").replace(/\*/g, "")}\\), of degree ${deg}`);
        }
    });
    const linear = problems.length === 0;
    const matrix = polys.map((poly) => vars.map((v) => poly.get(`${v}^1`) || ZERO));
    return { vars, entries: polys.length, linear, problems, matrix, polys };
}

// The coefficient of a monomial in one entry of a parsed formula, given as
// the power of each variable: coefficientOf(poly, { x: 1, y: 1 }) is the
// coefficient of xy.
export function coefficientOf(poly, powers) {
    const key = Object.keys(powers).filter((v) => powers[v] > 0).sort().map((v) => `${v}^${powers[v]}`).join("*");
    return poly.get(key) || ZERO;
}
// The monomials of one entry, as text ("xy", "x^2"; "1" for the constant).
export const monomialsOf = (poly) => [...poly.keys()].map((k) => (k ? k.replace(/\^1/g, "").replace(/\*/g, "") : "1"));

// A polynomial in one variable of degree at most `maxDegree`, as the list
// of its coefficients [constant, x, x^2, ...]: "1 + x", "2x^2 - x/3".
export function polynomialIn(text, variable = "x", maxDegree = 2) {
    const s = String(text || "").replace(/[−–]/g, "-").replace(/·|×/g, "*").trim();
    if (!s) throw new InputError("A polynomial is missing.");
    const poly = parsePolynomial(s, [variable]);
    const out = Array.from({ length: maxDegree + 1 }, () => ZERO);
    for (const [k, q] of poly) {
        const deg = P.degree(k);
        if (deg > maxDegree) throw new InputError(`"${s}" has degree ${deg}; the polynomials here have degree at most ${maxDegree}.`);
        out[deg] = q;
    }
    return out;
}
// Several polynomials, separated by commas, semicolons or new lines.
export function polynomialsIn(text, variable = "x", maxDegree = 2) {
    return splitTop(String(text || "")).map((part) => polynomialIn(part, variable, maxDegree));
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
// A sum written term by term, as the notes write it: c₁s₁ + c₂s₂ + ...,
// with no term for a zero coefficient, no 1 in front of a symbol, and a
// minus sign in place of "+ (-c)".  terms: [[Q, symbol TeX], ...]; a
// constant term has the symbol "".
function sumTex(terms, zero = "0") {
    let out = "";
    for (const [c, sym] of terms) {
        if (c.isZero()) continue;
        const neg = c.n < 0n, a = neg ? c.neg() : c;
        const num = a.eq(ONE) && sym ? "" : a.tex();
        out += (out ? (neg ? " - " : " + ") : (neg ? "-" : "")) + num + sym;
    }
    return out || zero;
}
// The factor λ - l of a characteristic polynomial, with its sign: (λ + 4).
const lambdaFactor = (l) => (Number(l) === 0 ? "\\lambda" : `(\\lambda ${Number(l) < 0 ? "+" : "-"} ${Math.abs(Number(l))})`);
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
            return { ok: false, title: `Step ${k} has the wrong size`, lines: [`It is \\(${p} \\times ${q}\\); the matrix you started with is \\(${m} \\times ${n}\\). Row operations never change the size.`] };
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
    if (shape(A).join() !== shape(R).join()) return { ok: false, title: "Your matrix has the wrong size", lines: [`\\(A\\) is ${sizeTex(A)}; your answer is ${sizeTex(R)}.`] };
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
    const A = parseMatrix(aText), x = parseVector(xText);
    const [m, n] = shape(A);
    if (x.length !== n) throw new ProblemError(`\\(A\\) has ${n} column${n === 1 ? "" : "s"}, so \\(\\vec{x}\\) needs ${entries(n)}; it has ${x.length}, and \\(A\\vec{x}\\) is not defined.`);
    const truth = mulVec(A, x);
    if (!String(yText || "").trim()) return { ok: "info", title: "The product (you gave no answer, so nothing was checked)", lines: [`\\(A\\vec{x} = ${texVector(truth)}\\).`] };
    const y = parseVector(yText);
    if (y.length !== m) return { ok: false, title: "Your answer has the wrong number of entries", lines: [`\\(A\\vec{x}\\) has one entry for each of the ${m} rows of \\(A\\); yours has ${y.length}.`] };
    if (vecEqual(truth, y)) return { ok: true, title: "Correct", lines: [`\\(A\\vec{x} = ${texVector(truth)}\\).`] };
    const wrong = y.map((v, i) => (v.eq(truth[i]) ? -1 : i)).filter((i) => i >= 0);
    return { ok: false, title: "Not quite", lines: [`Entr${wrong.length > 1 ? "ies" : "y"} ${listWords(wrong.map((i) => String(i + 1)))} ${wrong.length > 1 ? "are" : "is"} off. Entry \\(i\\) of \\(A\\vec{x}\\) is row \\(i\\) of \\(A\\) times \\(\\vec{x}\\), entry by entry, added up; or use the columns (Definition 2.13).`] };
}

// The student's solution of A x = b: one vector, or a general solution
// given as a particular vector and direction vectors.  An empty solution
// means "no solution" (the field says so).
export function checkSolution(augText, pText, dirsText) {
    const M = parseMatrix(augText);
    const [, cols] = shape(M);
    if (cols < 2) throw new ProblemError("An augmented matrix \\([A \\mid \\vec{b}]\\) has at least two columns: the coefficients and the right-hand side.");
    const bar = M.bar > 0 ? M.bar : cols - 1;
    if (M.map((r) => r.length - bar).some((k) => k !== 1)) throw new ProblemError("Give the augmented matrix \\([A \\mid \\vec{b}]\\) with one column after the bar (or the last column is \\(\\vec{b}\\)).");
    const A = M.map((r) => r.slice(0, bar)), b = M.map((r) => r[bar]);
    const n = bar;
    const sol = solve(A, b);
    const lines = [];
    const dirs = String(dirsText || "").trim() ? String(dirsText).split(/\n|;\s*(?=[[(])/).map((t) => t.trim()).filter(Boolean).map(parseVector) : [];
    if (!String(pText || "").trim()) {
        if (dirs.length) throw new InputError("Give a particular solution \\(\\vec{p}\\) with your direction vectors (or leave both empty if you found that there is no solution).");
        if (!sol.consistent) return { ok: true, title: "Correct: the system has no solution", lines: ["Row reduction gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\) (Remark 1.44)."] };
        return { ok: false, title: "The system has solutions", lines: ["You left the solution empty, which means no solution. But row reduction gives no row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\): the system is consistent (Remark 1.44). Check your row reduction, then give a solution."] };
    }
    const p = parseVector(pText);
    if (p.length !== n) return { ok: false, title: "Wrong number of entries", lines: [`A solution has one entry for each of the ${n} columns of \\(A\\) (one for each variable); yours has ${p.length}.`] };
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
        if (v.length !== n) return { ok: false, title: "A direction vector has the wrong size", lines: [...lines, `Direction ${i + 1} has ${entries(v.length)}; directions, like solutions, have ${entries(n)}.`] };
        if (!isZeroVec(mulVec(A, v))) return { ok: false, title: "A direction vector is wrong", lines: [...lines, `Direction ${i + 1} is not a solution of \\(A\\vec{x} = \\vec{0}\\): \\(A${texVector(v)} = ${texVector(mulVec(A, v))}\\).`] };
    }
    if (k === 0) return { ok: false, title: "There are no directions", lines: [...lines, "Every column of \\(A\\) has a pivot, so the solution is unique: \\(A\\vec{x} = \\vec{0}\\) has only \\(\\vec{0}\\), and the general solution has no direction vectors."] };
    const rank = rankOf(dirs);
    if (dirs.length !== k || rank !== k) {
        return { ok: false, title: "Not the whole solution set", lines: [...lines, `Each direction solves \\(A\\vec{x} = \\vec{0}\\), but the general solution needs ${k} independent direction${k === 1 ? "" : "s"}, one for each free variable; you gave ${dirs.length}${rank < dirs.length ? " (and they are dependent)" : ""}.`] };
    }
    return { ok: true, title: "Correct", lines: [...lines, `Your directions span all the solutions of \\(A\\vec{x} = \\vec{0}\\), so \\(\\vec{p} + \\operatorname{Span}\\{\\ldots\\}\\) is the whole solution set.`] };
}

export function checkMatrixOfT(formula, mText) {
    const T = parseTransformation(formula);
    const lines = [];
    if (!T.linear) {
        return { ok: false, title: "\\(T\\) is not linear, so it has no matrix", lines: [`In your formula, ${listWords(T.problems)}. A matrix transformation has no constant term and no term of degree 2 or more (Theorem 3.14 and Theorem 3.12).`] };
    }
    const truth = T.matrix;
    lines.push(`With the variables in the order ${T.vars.join(", ")}: \\(T(\\vec{e}_1), \\ldots\\) are the columns.`);
    if (!String(mText || "").trim()) return { ok: "info", title: "The matrix of \\(T\\) (you gave no answer, so nothing was checked)", lines: [...lines, `\\(A = ${texMatrix(truth)}\\).`] };
    const M = parseMatrix(mText);
    if (equal(M, truth)) return { ok: true, title: "Correct", lines: [`\\(${texMatrix(M)}\\vec{x}\\) gives back your formula for every \\(\\vec{x}\\).`] };
    const [m, n] = shape(truth);
    if (shape(M).join() === [n, m].join() && equal(M, transpose(truth))) return { ok: false, title: "Rows and columns are switched", lines: [`You wrote the images of \\(\\vec{e}_1, \\vec{e}_2, \\ldots\\) as rows. They are the columns (Theorem 3.15): \\(A = ${texMatrix(truth)}\\).`] };
    if (shape(M).join() !== [m, n].join()) return { ok: false, title: "The size is wrong", lines: [`\\(T\\) goes from \\(\\mathbb{R}^${n}\\) to \\(\\mathbb{R}^${m}\\), so its matrix is \\(${m} \\times ${n}\\).`] };
    const wrongCols = [];
    for (let j = 0; j < n; j++) if (!truth.every((row, i) => row[j].eq(M[i][j]))) wrongCols.push(j);
    return { ok: false, title: "Not quite", lines: [`Column${wrongCols.length > 1 ? "s" : ""} ${listWords(wrongCols.map((j) => String(j + 1)))} should be \\(T(\\vec{e}_{${wrongCols[0] + 1}})${wrongCols.length > 1 ? ", \\ldots" : ""}\\): put \\(${T.vars[wrongCols[0]]} = 1\\) and the other variables \\(= 0\\) in the formula.`] };
}

export const transpose = (A) => { sizeOf(A); return A[0].map((_, j) => A.map((row) => row[j])); };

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
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    if (m !== n) throw new ProblemError(`Eigenvectors are defined for square matrices; \\(A\\) is \\(${m} \\times ${n}\\).`);
    const v = parseVector(vText), l = Q.parse(lText);
    if (v.length !== n) return { ok: false, title: "Your vector has the wrong number of entries", lines: [`\\(A\\) is \\(${n} \\times ${n}\\), so its eigenvectors have ${entries(n)}; yours has ${v.length}.`] };
    if (isZeroVec(v)) return { ok: false, title: "Not an eigenvector", lines: ["An eigenvector is nonzero by definition."] };
    const Av = mulVec(A, v), lv = scale(l, v);
    if (vecEqual(Av, lv)) return { ok: true, title: "Correct", lines: [`\\(A\\vec{v} = ${texVector(Av)} = ${l.tex()}\\,\\vec{v}\\).`] };
    const i = v.findIndex((x) => !x.isZero());
    const ratio = Av[i].div(v[i]);
    const multiple = vecEqual(Av, scale(ratio, v));
    return { ok: false, title: "Not quite", lines: [`\\(A\\vec{v} = ${texVector(Av)}\\), which is not \\(${l.tex()}\\,\\vec{v}\\).${multiple ? ` It is \\(${ratio.tex()}\\,\\vec{v}\\): \\(\\vec{v}\\) is an eigenvector for \\(\\lambda = ${ratio.tex()}\\).` : " It is not a multiple of \\(\\vec{v}\\), so \\(\\vec{v}\\) is not an eigenvector."}`] };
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
// Randomized problems, each with a checker built on the engine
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
    "rref": "Row reduce a matrix to reduced row-echelon form",
    "solve": "Solve a system of linear equations",
    "span": "Is a vector a linear combination of others?",
    "independence": "Linearly independent or not?",
    "matrix-of-T": "Find the matrix of a linear transformation",
    "image": "Compute an image \\(T(\\vec{x})\\)",
    "one-to-one-onto": "Decide one-to-one and onto",
    "linear-or-not": "Linear or not?",
    "special": "Matrices of rotations, reflections, projections and shears",
    "in-range": "Is a vector in the range?",
    "product": "Multiply two matrices",
    "inverse": "Find the inverse of a matrix",
    "bases": "Rank, and bases of \\(\\operatorname{Col} A\\) and \\(\\operatorname{Nul} A\\)",
    "determinant": "Compute a determinant",
    "det-rules": "Determinants of products, inverses and transposes",
    "coordinates": "Coordinates relative to a basis",
    "change-of-basis": "A change of basis matrix",
    "eigenvalues": "Eigenvalues of a \\(2 \\times 2\\) matrix",
    "diagonalize": "Diagonalize a \\(2 \\times 2\\) matrix",
    "steady-state": "The steady state of a Markov chain",
    "projection": "Project a vector onto a line",
    "gram-schmidt": "Gram–Schmidt for two vectors",
    "least-squares": "A least-squares solution",
};

// The chapter each kind of practice problem belongs to.
export const PRACTICE_CHAPTER = {
    "rref": 1, "solve": 1, "span": 2, "independence": 2,
    "matrix-of-T": 3, "image": 3, "one-to-one-onto": 3, "linear-or-not": 3, "special": 3, "in-range": 3,
    "product": 4, "inverse": 4, "bases": 5, "determinant": 6, "det-rules": 6,
    "coordinates": 7, "change-of-basis": 7, "eigenvalues": 8, "diagonalize": 8,
    "steady-state": 9, "projection": 10, "gram-schmidt": 10, "least-squares": 10,
};

export function makeProblem(kind, seed = Date.now()) {
    return answered(makeProblemOf(kind, seed));
}

function makeProblemOf(kind, seed) {
    const r = rng(seed);
    if (kind === "matrix-of-T") {
        const m = randInt(r, 2, 3), n = randInt(r, 2, 3);
        const A = randomMatrix(r, m, n);
        return {
            kind, seed,
            prompt: `Let \\(T : \\mathbb{R}^${n} \\to \\mathbb{R}^${m}\\) be the linear transformation \\[${formulaTex(A)}.\\] Find the matrix \\(A\\) of \\(T\\).`,
            inputs: [{ name: "A", label: `Your matrix (${m} rows): rows separated by ; as in [1 2; 3 4]`, type: "matrix", rows: m, cols: n }],
            check: safe((ans) => (sameMatrix(A, ans.A) ? [true, "Correct."] : [false, `Not quite. The columns are \\(T(\\vec{e}_1), \\ldots, T(\\vec{e}_${n})\\): put one variable equal to 1 and the others equal to 0.`])),
            solution: [`\\(T(\\vec{e}_j)\\) is the \\(j\\)th column (Theorem 3.15): \\(A = ${texMatrix(A)}\\).`],
            answer: { A: plainMatrix(A) },
            data: { A },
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
            check: safe((ans) => {
                const given = parseVector(ans.y);
                if (given.length !== m) return [false, `\\(T(\\vec{x})\\) has ${m} entries, one for each row of \\(A\\); yours has ${given.length}.`];
                return vecEqual(given, y) ? [true, "Correct."] : [false, "Not quite. \\(A\\vec{x}\\) is the combination of the columns of \\(A\\) with the entries of \\(\\vec{x}\\) as weights (Definition 2.13)."];
            }),
            solution: [`\\(A\\vec{x} = ${x.map((xi, j) => `${xi.n < 0n ? "(" + xi.tex() + ")" : xi.tex()}${texVector(A.map((row) => row[j]))}`).join(" + ")} = ${texVector(y)}\\).`],
            answer: { y: y.join(", ") },
            data: { A, x },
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
            check: safe((ans) => {
                const right1 = (ans.one === "yes") === a.oneToOne, right2 = (ans.onto === "yes") === a.onto;
                return [right1 && right2, right1 && right2 ? "Correct." : `${right1 ? "One-to-one is right" : "Look again at one-to-one: count the columns with a pivot"}; ${right2 ? "onto is right" : "look again at onto: count the rows with a pivot"}.`];
            }),
            solution: [`The reduced form is \\(${texMatrix(a.R)}\\), with ${a.rank} pivot${a.rank === 1 ? "" : "s"}.`,
                `One-to-one: ${a.oneToOne ? "yes, a pivot in every column" : "no, a column without a pivot"}. Onto: ${a.onto ? "yes, a pivot in every row" : "no, a row without a pivot"}.`],
            answer: { one: a.oneToOne ? "yes" : "no", onto: a.onto ? "yes" : "no" },
            data: { A },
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
            check: safe((ans) => {
                if ((ans.lin === "yes") !== linear) return [false, linear ? "Not quite: every entry is a combination of \\(x\\) and \\(y\\) with constant coefficients, so \\(T\\) is a matrix transformation." : "Not quite: look for a constant term, a square or a product. Try \\(T(\\vec{0})\\) or \\(T(2\\vec{x})\\)."];
                const gaveA = String(ans.A || "").trim() !== "";
                if (!linear) return gaveA ? [false, "Right, \\(T\\) is not linear, but you also gave a matrix, and the two contradict each other: a transformation with a matrix is linear (Theorem 3.14). Leave the matrix empty."] : [true, `Correct. ${twist === "constant" ? "\\(T(\\vec{0}) \\neq \\vec{0}\\)" : "Doubling the input does not double the output"}, so \\(T\\) is not linear.`];
                if (!gaveA) return [false, "Right, it is linear. Now give its matrix."];
                return sameMatrix(A, ans.A) ? [true, "Correct."] : [false, "It is linear, but the matrix is not right: its columns are \\(T(\\vec{e}_1)\\) and \\(T(\\vec{e}_2)\\)."];
            }),
            solution: [linear ? `Linear: \\(T(\\vec{x}) = ${texMatrix(A)}\\vec{x}\\) (Theorem 3.14).` : `Not linear: the ${twist === "constant" ? "constant term moves the origin, \\(T(\\vec{0}) \\neq \\vec{0}\\)" : "term of degree 2 breaks \\(T(2\\vec{x}) = 2T(\\vec{x})\\)"} (Theorem 3.12).`],
            answer: { lin: linear ? "yes" : "no", A: linear ? plainMatrix(A) : "" },
            data: { A, twist, extra },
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
            check: safe((ans) => {
                const given = parseVector(ans.y);
                const okA = sameMatrix(A, ans.A), okY = given.length === 2 && vecEqual(given, y);
                return [okA && okY, okA && okY ? "Correct." : `${okA ? "The matrix is right" : "The matrix is not right: find where \\(\\vec{e}_1\\) and \\(\\vec{e}_2\\) go, and use them as columns"}; ${okY ? "the image is right" : given.length === 2 ? "the image is not right" : `the image has 2 entries, and yours has ${given.length}`}.`];
            }),
            solution: [`The columns are \\(T(\\vec{e}_1)\\) and \\(T(\\vec{e}_2)\\): \\(A = ${texMatrix(A)}\\), and \\(T${texVector(x)} = ${texVector(y)}\\).`],
            answer: { A: plainMatrix(A), y: y.join(", ") },
            data: { which, k, x },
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
            inputs: [{ name: "inr", label: "In the range?", type: "yesno" }, { name: "x", label: `An input \\(\\vec{x}\\) (${n} entries), if it is`, type: "vector", optional: true }],
            check: safe((ans) => {
                if ((ans.inr === "yes") !== sol.consistent) return [false, sol.consistent ? "Not quite: the system \\(A\\vec{x} = \\vec{b}\\) is consistent." : "Not quite: row reducing \\([A \\mid \\vec{b}]\\) gives a row \\([0 \\ \\cdots \\ 0 \\mid d]\\) with \\(d \\neq 0\\)."];
                const gaveX = String(ans.x || "").trim() !== "";
                if (!sol.consistent) return gaveX ? [false, "Right, \\(\\vec{b}\\) is not in the range, but you also gave an input \\(\\vec{x}\\), and the two contradict each other. Leave \\(\\vec{x}\\) empty when there is none."] : [true, "Correct: \\(A\\vec{x} = \\vec{b}\\) is inconsistent."];
                if (!gaveX) return [false, "Right, it is in the range. Now give an input \\(\\vec{x}\\)."];
                const x = parseVector(ans.x);
                if (x.length !== n) return [false, `It is in the range, but an input of \\(T\\) has ${n} entries, one for each column of \\(A\\); yours has ${x.length}.`];
                return vecEqual(mulVec(A, x), b) ? [true, "Correct."] : [false, "It is in the range, but your \\(\\vec{x}\\) does not give \\(\\vec{b}\\): check \\(A\\vec{x}\\)."];
            }),
            solution: sol.consistent
                ? [`Row reducing \\(\\left[\\,A \\mid \\vec{b}\\,\\right]\\) gives a consistent system; one input is \\(${texVector(sol.particular)}\\)${sol.basis.length ? ", and adding any solution of \\(A\\vec{x} = \\vec{0}\\) gives others" : ""}.`]
                : ["Row reducing \\(\\left[\\,A \\mid \\vec{b}\\,\\right]\\) gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\), so \\(\\vec{b}\\) is not in the range."],
            answer: { inr: sol.consistent ? "yes" : "no", x: sol.consistent ? sol.particular.join(", ") : "" },
            data: { A, b },
            related: "eg-attainable-outputs",
        };
    }
    const more = MORE[kind];
    if (more) return Object.assign({ kind, seed }, more(r));
    throw new Error(`unknown kind ${kind}`);
}

// Every practice check first makes sure each question was answered: a
// Yes/No left unanswered, or a required answer left empty, is not a verdict
// (the page asks for it before checking; this is the same rule in the
// engine, so that an empty Yes/No is never read as No).
function answered(p) {
    const check = p.check;
    p.check = (ans) => {
        for (const inp of p.inputs) {
            const v = String((ans || {})[inp.name] || "").trim();
            if (inp.type === "yesno" && v !== "yes" && v !== "no") throw new InputError(`Choose Yes or No: ${inp.label}`);
            if (inp.type !== "yesno" && !inp.optional && !v) throw new InputError(`Fill in: ${inp.label}.`);
        }
        return check(ans);
    };
    return p;
}

// A matrix as the explorer's address parameter: rows by ":", entries by ",".
// Entries stay exact (1/3, not 0.3333): the explorer finds rank, range and
// null space from them, and rounds only to draw.
export function explorerVector(v) {
    return v.map((q) => (q.d === 1n ? String(q.n) : `${q.n}/${q.d}`)).join(",");
}
export function explorerParam(A) {
    return A.map(explorerVector).join(":");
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

// =====================================================================
//                    Chapters 1, 2 and 4 to 10
// =====================================================================

// Several vectors: one per line, or (1, 2), (3, 4), or [1 2; 3 4] read as
// rows when `asRows` (default: each bracket group or line is one vector).
export function parseVectors(text) {
    const s = String(text || "").trim();
    if (!s) return [];
    const groups = s.match(/[[(][^[\]()]*[\])]/g);
    if (groups && groups.length) {
        // Nothing may be left outside the brackets (it would be ignored).
        if (/[^\s,;[\]()]/.test(s.replace(/[[(][^[\]()]*[\])]/g, " "))) throw new InputError("Write every vector in brackets, as in (1, 2, 3), one per line: part of what you typed is outside the brackets.");
        return groups.map(parseVector);
    }
    return s.split(/\n|;/).map((t) => t.trim()).filter(Boolean).map(parseVector);
}

// The matrix with the given vectors as its columns: at least one vector,
// all with the same number of entries.
export function columns(vs) {
    if (!Array.isArray(vs) || !vs.length) throw new ProblemError("There are no vectors.");
    const n = lengthOf(vs[0], "Vector 1");
    vs.forEach((v, j) => {
        const k = lengthOf(v, `Vector ${j + 1}`);
        if (k !== n) throw new ProblemError(`The vectors must all have the same number of entries: vector ${j + 1} has ${entries(k)} and vector 1 has ${entries(n)}.`);
    });
    return vs[0].map((_, i) => vs.map((v) => v[i]));
}
const identity = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));
export const dot = (u, v) => { sameLength(u, v, "A dot product"); return u.reduce((s, x, i) => s.add(x.mul(v[i])), ZERO); };
const scale = (c, v) => { lengthOf(v); return v.map((x) => x.mul(c)); };
export const add = (u, v) => { sameLength(u, v, "A sum of vectors"); return u.map((x, i) => x.add(v[i])); };
export const sub = (u, v) => { sameLength(u, v, "A difference of vectors"); return u.map((x, i) => x.sub(v[i])); };
const isMultiple = (u, v) => {
    // u = c v for some c != 0 (v nonzero); vectors of different lengths are
    // not multiples of each other.
    if (lengthOf(u) !== lengthOf(v)) return false;
    const i = v.findIndex((x) => !x.isZero());
    if (i < 0 || u[i].isZero()) return false;
    const c = u[i].div(v[i]);
    return vecEqual(u, scale(c, v));
};
const fmtVec = (v) => v.map(String).join(", ");

export function inverse(A) {
    const [m, n] = sizeOf(A);
    if (m !== n) return null;
    const aug = A.map((row, i) => [...row, ...identity(n)[i]]);
    const { R } = rref(aug);
    const left = R.map((row) => row.slice(0, n));
    if (!equal(left, identity(n))) return null;
    return R.map((row) => row.slice(n));
}

export function det(A) {
    const M = copy(A);
    const [n, k] = sizeOf(M);
    if (n !== k) throw new ProblemError(`Determinants are for square matrices; this one is \\(${n} \\times ${k}\\).`);
    let d = ONE;
    for (let c = 0; c < n; c++) {
        let p = c;
        while (p < n && M[p][c].isZero()) p++;
        if (p === n) return ZERO;
        if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = d.neg(); }
        d = d.mul(M[c][c]);
        for (let i = c + 1; i < n; i++) {
            const f = M[i][c].div(M[c][c]);
            if (!f.isZero()) M[i] = M[i].map((x, j) => x.sub(f.mul(M[c][j])));
        }
    }
    return d;
}

const rankOf = (vs) => (vs.length ? rref(columns(vs)).rank : 0);

// ------------------------------------------------------------- checks

export function checkInverse(aText, bText) {
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    if (m !== n) throw new ProblemError(`Only square matrices have inverses; \\(A\\) is \\(${m} \\times ${n}\\) (Remark 4.32).`);
    const truth = inverse(A);
    // An empty answer means "A is not invertible" (the field says so).
    if (!String(bText || "").trim()) {
        return truth
            ? { ok: false, title: "A is invertible", lines: ["You left the inverse empty, which means not invertible. But \\(A\\) row reduces to \\(I\\), so it has an inverse (Theorem 4.43): row reduce \\(\\left[\\,A \\mid I\\,\\right]\\) to find it (Algorithm 4.40)."] }
            : { ok: true, title: "Correct: A is not invertible", lines: ["Row reducing \\(A\\) does not give \\(I\\): a column has no pivot (Theorem 4.43)."] };
    }
    const B = parseMatrix(bText);
    if (!truth) return { ok: false, title: "A has no inverse", lines: ["The reduced row-echelon form of \\(A\\) is not \\(I\\), so no matrix \\(B\\) has \\(AB = I\\) (Theorem 4.43)."] };
    if (shape(B).join() !== shape(A).join()) return { ok: false, title: "The size is wrong", lines: [`The inverse of an \\(${n} \\times ${n}\\) matrix is \\(${n} \\times ${n}\\); yours is ${sizeTex(B)}.`] };
    const AB = mulMat(A, B);
    if (equal(AB, identity(n))) return { ok: true, title: "Correct", lines: [`\\(AB = I\\), so \\(B = A^{-1}\\) (Theorem 4.68, condition 8).`] };
    const wrongCols = [];
    for (let j = 0; j < n; j++) if (!AB.every((row, i) => row[j].eq(i === j ? ONE : ZERO))) wrongCols.push(j);
    return { ok: false, title: "Not quite", lines: [`\\(AB = ${texMatrix(AB)}\\), not \\(I\\). Column${wrongCols.length > 1 ? "s" : ""} ${listWords(wrongCols.map((j) => String(j + 1)))} of your matrix ${wrongCols.length > 1 ? "are" : "is"} off: column \\(j\\) of \\(A^{-1}\\) solves \\(A\\vec{x} = \\vec{e}_j\\) (Example 4.44).`] };
}

export function checkMatMul(aText, bText, cText) {
    const A = parseMatrix(aText), B = parseMatrix(bText);
    const [m, n] = shape(A), [p, q] = shape(B);
    if (n !== p) throw new ProblemError(`\\(AB\\) is not defined: \\(A\\) has ${n} column${n === 1 ? "" : "s"} and \\(B\\) has ${p} row${p === 1 ? "" : "s"}; they must match (Remark 4.14).`);
    const truth = mulMat(A, B);
    if (!String(cText || "").trim()) return { ok: "info", title: "The product (you gave no answer, so nothing was checked)", lines: [`\\(AB = ${texMatrix(truth)}\\), of size \\(${m} \\times ${q}\\).`] };
    const C = parseMatrix(cText);
    if (shape(C).join() !== [m, q].join()) return { ok: false, title: "The size is wrong", lines: [`\\(AB\\) is \\(${m} \\times ${q}\\): the outer sizes of \\(${m} \\times ${n}\\) and \\(${p} \\times ${q}\\) (Remark 4.14). Yours is ${sizeTex(C)}.`] };
    if (equal(C, truth)) return { ok: true, title: "Correct", lines: [`\\(AB = ${texMatrix(truth)}\\).`] };
    const bad = [];
    C.forEach((row, i) => row.forEach((x, j) => { if (!x.eq(truth[i][j])) bad.push(`(${i + 1}, ${j + 1})`); }));
    return { ok: false, title: "Not quite", lines: [`The ${bad.length === 1 ? "entry" : "entries"} ${listWords(bad.slice(0, 4))}${bad.length > 4 ? ", …" : ""} ${bad.length === 1 ? "is" : "are"} off. The \\((i, j)\\)-entry is row \\(i\\) of \\(A\\) times column \\(j\\) of \\(B\\) (Theorem 4.16).`] };
}

export function checkDeterminant(aText, dText) {
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    if (m !== n) throw new ProblemError(`Determinants are for square matrices; \\(A\\) is \\(${m} \\times ${n}\\).`);
    const truth = det(A);
    if (!String(dText || "").trim()) return { ok: "info", title: "The determinant (you gave no answer, so nothing was checked)", lines: [`\\(\\det A = ${truth.tex()}\\).`] };
    const d = Q.parse(dText);
    if (d.eq(truth)) return { ok: true, title: "Correct", lines: [`\\(\\det A = ${truth.tex()}\\)${truth.isZero() ? ", so \\(A\\) is not invertible (Theorem 6.16)" : ""}.`] };
    const hint = d.eq(truth.neg()) ? "Your answer has the wrong sign: check the signs \\((-1)^{i+j}\\) of the cofactors, or count the row interchanges (Theorem 6.11)." : "Expand along the row or column with the most zeros (Remark 6.6), or reduce to triangular form and keep track of each operation (Theorem 6.11).";
    return { ok: false, title: "Not quite", lines: [hint] };
}

// The weights a student gave for a combination of k vectors: exactly one
// for each vector (none ignored, none added).
function weightsProblem(w, k) {
    return w.length === k ? null : `✗ Give ${k} weight${k === 1 ? "" : "s"}, one for each vector; you gave ${w.length}.`;
}

// Is the set independent?  The claim (Yes/No) and the weights of a relation
// are checked separately, and each is checked whenever it is given: weights
// must be one for each vector, not all 0, and give the zero vector, whether
// the set is independent or not.  Weights given with the claim
// "independent" contradict it.
export function checkIndependence(vText, claim, relText) {
    const vs = parseVectors(vText);
    if (vs.length < 1) throw new InputError("Give the vectors, one per line, as in (1, 2, 3).");
    const n = vs[0].length;
    if (vs.some((v) => v.length !== n)) throw new ProblemError("The vectors must all have the same number of entries: they are vectors of one space \\(\\mathbb{R}^n\\).");
    const asked = claim !== null && claim !== undefined;
    const given = String(relText || "").trim() !== "";
    if (!asked && !given) {
        return { ok: "info", title: "Answer the question first", lines: ["Choose Yes or No: are the vectors linearly independent? (If they are dependent, you can also give the weights of a nontrivial combination equal to \\(\\vec{0}\\).)"] };
    }
    const k = vs.length;
    const A = columns(vs);
    const independent = rankOf(vs) === k;
    const lines = [];
    let ok = true;
    if (asked) {
        ok = claim === independent;
        const truth = independent ? "linearly independent: only the trivial combination gives \\(\\vec{0}\\) (Theorem 2.44)" : "linearly dependent";
        // The mark is for the student's answer: a cross never stands in front
        // of a true statement alone, where it would read as its negation.
        lines.push(ok ? `✓ The set is ${truth}.` : `✗ You answered that the set is ${claim ? "independent" : "dependent"}; it is ${truth}.`);
        if (!independent && k > n) lines.push(`There are ${k} vectors in \\(\\mathbb{R}^${n}\\), more than ${n} (Theorem 2.47).`);
    }
    if (given) {
        const w = parseVector(relText);
        let line = weightsProblem(w, k);
        if (!line && isZeroVec(w)) line = "✗ Your weights are all 0. That is the trivial combination, which gives \\(\\vec{0}\\) for every set of vectors; a relation that shows dependence has at least one weight that is not 0.";
        if (!line) {
            const combo = mulVec(A, w);
            line = isZeroVec(combo) ? "✓ Your weights give a nontrivial combination equal to \\(\\vec{0}\\), so the set is linearly dependent." : `✗ Your weights do not give \\(\\vec{0}\\): the combination is \\(${texVector(combo)}\\).`;
        }
        ok = ok && line.startsWith("✓");
        lines.push(line);
        if (claim === true && !isZeroVec(w)) {
            ok = false;
            lines.push("✗ Your two answers contradict each other: you chose independent, but gave the weights of a relation. A nontrivial combination equal to \\(\\vec{0}\\) would make the set dependent; leave the weights empty for an independent set.");
        }
    } else if (asked && !independent) {
        lines.push(`For example, the weights \\((${fmtVec(solve(A, null).basis[0])})\\) give \\(\\vec{0}\\).`);
    }
    return { ok, title: ok ? "Correct" : "Not quite", lines };
}

// Is b in the span?  The claim and the weights are checked separately, and
// the weights whenever they are given: one for each vector, and their
// combination must be b, whether b is in the span or not.  Weights given
// with the claim "not in the span" contradict it.
export function checkSpan(vText, bText, claim, wText) {
    const vs = parseVectors(vText);
    if (!vs.length) throw new InputError("Give the vectors, one per line.");
    const b = parseVector(bText);
    if (vs.some((v) => v.length !== b.length)) throw new ProblemError(`The vectors and \\(\\vec{b}\\) must have the same number of entries; \\(\\vec{b}\\) has ${b.length}.`);
    const asked = claim !== null && claim !== undefined;
    const given = String(wText || "").trim() !== "";
    if (!asked && !given) {
        return { ok: "info", title: "Answer the question first", lines: ["Choose Yes or No: is \\(\\vec{b}\\) in the span? (If it is, you can also give the weights.)"] };
    }
    const k = vs.length;
    const A = columns(vs);
    const sol = solve(A, b);
    const lines = [];
    let ok = true;
    if (asked) {
        ok = claim === sol.consistent;
        lines.push(`${ok ? "✓" : "✗"} \\(\\vec{b}\\) is ${sol.consistent ? "" : "not "}in the span: the system with augmented matrix \\(\\left[\\,\\vec{v}_1 \\cdots \\vec{v}_k \\mid \\vec{b}\\,\\right]\\) is ${sol.consistent ? "consistent" : "inconsistent"} (Remark 2.16).`);
    }
    if (given) {
        const w = parseVector(wText);
        let line = weightsProblem(w, k);
        if (!line) {
            const combo = mulVec(A, w);
            line = vecEqual(combo, b) ? "✓ Your weights give \\(\\vec{b}\\)." : `✗ Your weights do not give \\(\\vec{b}\\): the combination is \\(${texVector(combo)}\\), not \\(${texVector(b)}\\).`;
        }
        ok = ok && line.startsWith("✓");
        lines.push(line);
        if (claim === false) {
            ok = false;
            lines.push("✗ Your two answers contradict each other: you chose “not in the span”, but gave weights. Weights that give \\(\\vec{b}\\) would put it in the span; leave them empty when it is not.");
        }
    } else if (asked && sol.consistent) {
        lines.push(`One choice of weights is \\((${fmtVec(sol.particular)})\\)${sol.basis.length ? "; there are infinitely many, since the vectors are dependent" : ""}.`);
    }
    return { ok, title: ok ? "Correct" : "Not quite", lines };
}

// A basis of Col A or Nul A given by the student.
export function checkBasis(aText, which, vText) {
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    const vs = parseVectors(vText);
    const a = analyze(A);
    const dim = which === "col" ? a.rank : n - a.rank;
    const name = which === "col" ? "\\(\\operatorname{Col} A\\)" : "\\(\\operatorname{Nul} A\\)";
    const size = which === "col" ? m : n;
    if (dim === 0) {
        const ok = vs.length === 0;
        return { ok, title: ok ? "Correct" : "Not quite", lines: [`${name} is \\(\\{\\vec{0}\\}\\), whose basis is empty (dimension 0).`] };
    }
    if (!vs.length) return { ok: false, title: "Give the basis vectors", lines: [`${name} has dimension ${dim}, so a basis has ${dim} vector${dim === 1 ? "" : "s"}.`] };
    if (vs.some((v) => v.length !== size)) return { ok: false, title: "The vectors have the wrong size", lines: [`Vectors of ${name} have ${entries(size)}.`] };
    const inside = vs.map((v) => (which === "col" ? solve(A, v).consistent : isZeroVec(mulVec(A, v))));
    const outside = inside.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
    if (outside.length) return { ok: false, title: "Not every vector is in " + (which === "col" ? "\\(\\operatorname{Col} A\\)" : "\\(\\operatorname{Nul} A\\)"), lines: [`Vector${outside.length > 1 ? "s" : ""} ${listWords(outside.map((i) => String(i + 1)))} ${which === "col" ? (outside.length > 1 ? "are not combinations" : "is not a combination") + " of the columns of \\(A\\)" : (outside.length > 1 ? "do not satisfy" : "does not satisfy") + " \\(A\\vec{x} = \\vec{0}\\)"}.`] };
    if (rankOf(vs) < vs.length) return { ok: false, title: "Your vectors are dependent", lines: ["A basis must be linearly independent (Definition 5.15)."] };
    if (vs.length !== dim) return { ok: false, title: "Not the whole subspace", lines: [`${name} has dimension ${dim} (${which === "col" ? "the number of pivots, Observation 5.28" : "the number of free variables, Theorem 5.37"}); you gave ${vs.length} vector${vs.length === 1 ? "" : "s"}.`] };
    return { ok: true, title: "Correct", lines: [dim === 1 ? `Your vector is in ${name}, it is not \\(\\vec{0}\\), and ${name} has dimension 1, so it forms a basis.` : `Your ${dim} vectors are in ${name}, independent, and as many as its dimension, so they form a basis.`] };
}

// Coordinates relative to a basis: the basis vectors all of one size, the
// vector x of the same size, the vectors independent (a basis of the space
// they span) and x in their span; then [x]_B is one number for each basis
// vector, and it is right exactly when the combination gives x.
export function checkCoordinates(bText, xText, cText) {
    const bs = parseVectors(bText);
    if (!bs.length) throw new InputError("Give the basis vectors, one per line, as in (3, 1).");
    const n = bs[0].length;
    if (bs.some((v) => v.length !== n)) throw new ProblemError("The basis vectors must all have the same number of entries: a basis lives in one space \\(\\mathbb{R}^n\\).");
    const x = parseVector(xText);
    if (x.length !== n) throw new ProblemError(`\\(\\vec{x}\\) has ${entries(x.length)}, but the basis vectors have ${n}: \\(\\vec{x}\\) must be a vector of the same space \\(\\mathbb{R}^${n}\\).`);
    const k = bs.length;
    const B = columns(bs);
    if (rankOf(bs) < k) throw new ProblemError(`These vectors are linearly dependent, so they are not a basis${k > n ? ` (there are ${k} of them in \\(\\mathbb{R}^${n}\\))` : ""}: coordinates relative to them would not be unique.`);
    const sol = solve(B, x);
    if (!sol.consistent) throw new ProblemError(`\\(\\vec{x}\\) is not in the span of these ${k} vectors (they span a subspace of \\(\\mathbb{R}^${n}\\), not all of it), so it has no coordinates relative to them.`);
    const truth = sol.particular;
    const combo = (c) => c.map((ci, i) => `${ci.n < 0n ? "(" + ci.tex() + ")" : ci.tex()}\\vec{b}_${i + 1}`).join(" + ");
    if (!String(cText || "").trim()) return { ok: "info", title: "The coordinates (you gave no answer, so nothing was checked)", lines: [`\\([\\vec{x}]_{\\mathcal{B}} = ${texVector(truth)}\\): solve \\(P_{\\mathcal{E} \\leftarrow \\mathcal{B}}\\,\\vec{c} = \\vec{x}\\) (Corollary 7.28).`] };
    const c = parseVector(cText);
    if (c.length !== k) return { ok: false, title: "Wrong number of coordinates", lines: [`Give ${k} coordinate${k === 1 ? "" : "s"}, one for each basis vector; you gave ${c.length}.`] };
    const Bc = mulVec(B, c);
    if (vecEqual(Bc, x)) return { ok: true, title: "Correct", lines: [`\\(${combo(c)} = \\vec{x}\\).`] };
    return { ok: false, title: "Not quite", lines: [`\\(${combo(c)} = ${texVector(Bc)}\\), not \\(\\vec{x}\\).`] };
}

export function checkDiagonalization(aText, pText, dText) {
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    if (m !== n) throw new ProblemError(`Only a square matrix can be diagonalized; \\(A\\) is \\(${m} \\times ${n}\\).`);
    const hasP = String(pText || "").trim() !== "", hasD = String(dText || "").trim() !== "";
    if (!hasP || !hasD) return { ok: "info", title: "Give both \\(P\\) and \\(D\\) (nothing was checked)", lines: ["A diagonalization is a pair: an invertible \\(P\\) whose columns are eigenvectors of \\(A\\), and a diagonal \\(D\\) with the matching eigenvalues, in the same order (Theorem 8.19)."] };
    const P = parseMatrix(pText), D = parseMatrix(dText);
    const sizes = [["P", P], ["D", D]].filter(([, X]) => shape(X).join() !== [n, n].join());
    if (sizes.length) return { ok: false, title: "The sizes are wrong", lines: [`\\(A\\) is \\(${n} \\times ${n}\\), so \\(P\\) and \\(D\\) are \\(${n} \\times ${n}\\) too; ${sizes.map(([name, X]) => `your \\(${name}\\) is ${sizeTex(X)}`).join(" and ")}.`] };
    const offDiag = D.some((row, i) => row.some((x, j) => i !== j && !x.isZero()));
    if (offDiag) return { ok: false, title: "\\(D\\) is not diagonal", lines: ["Its entries off the main diagonal must be 0."] };
    if (det(P).isZero()) return { ok: false, title: "\\(P\\) is not invertible", lines: ["Its columns must be linearly independent eigenvectors (Theorem 8.19)."] };
    const AP = mulMat(A, P), PD = mulMat(P, D);
    if (equal(AP, PD)) return { ok: true, title: "Correct", lines: ["\\(AP = PD\\) with \\(P\\) invertible, so \\(A = PDP^{-1}\\): each column of \\(P\\) is an eigenvector for the matching diagonal entry of \\(D\\)."] };
    const bad = [];
    for (let j = 0; j < n; j++) if (!AP.every((row, i) => row[j].eq(PD[i][j]))) bad.push(j);
    return { ok: false, title: "Not quite", lines: [`Column${bad.length > 1 ? "s" : ""} ${listWords(bad.map((j) => String(j + 1)))} of \\(P\\) ${bad.length > 1 ? "are not eigenvectors for the matching entries" : "is not an eigenvector for the matching entry"} of \\(D\\): check \\(A\\vec{p}_j = d_{jj}\\vec{p}_j\\).`] };
}

// A steady state of the Markov chain with transition matrix T.  The problem
// is checked first: T square, and stochastic as in the notes (each column a
// probability vector).  Then the three conditions on S are checked one by
// one, and S is right exactly when all three hold: no negative entry,
// entries adding up to 1, and TS = S.
export function checkSteadyState(tText, sText) {
    const T = parseMatrix(tText);
    const [m, n] = shape(T);
    if (m !== n) throw new ProblemError(`\\(T\\) must be square, with one row and one column for each state; it is \\(${m} \\times ${n}\\).`);
    const negative = T.some((row) => row.some((x) => x.n < 0n));
    const sums = T[0].map((_, j) => T.reduce((s, row) => s.add(row[j]), ZERO));
    const off = sums.map((x, j) => (x.eq(ONE) ? -1 : j)).filter((j) => j >= 0);
    if (negative || off.length) {
        const why = [negative ? "it has a negative entry" : "", off.length ? `column${off.length > 1 ? "s" : ""} ${listWords(off.map((j) => String(j + 1)))} add${off.length > 1 ? "" : "s"} up to ${listWords(off.map((j) => `\\(${sums[j].tex()}\\)`))}, not 1` : ""].filter(Boolean).join(", and ");
        throw new ProblemError(`\\(T\\) is not a stochastic matrix: ${why}. In the notes each column of a transition matrix is a probability vector, with nonnegative entries adding up to 1 (Definition 9.8), so steady states are checked only for such a \\(T\\).`);
    }
    if (!String(sText || "").trim()) {
        // (T - I) S = 0 together with "the entries add up to 1".
        const N = [...T.map((row, i) => row.map((x, j) => (i === j ? x.sub(ONE) : x))), T[0].map(() => ONE)];
        const sol = solve(N, [...T.map(() => ZERO), ONE]);
        const lines = sol.basis.length
            ? ["\\(T\\) has more than one steady state (it is not regular): the solutions of \\((T - I)\\vec{S} = \\vec{0}\\) whose entries add up to 1 and are not negative are all steady states."]
            : [`\\(\\vec{S} = ${texVector(sol.particular)}\\): the solution of \\((T - I)\\vec{S} = \\vec{0}\\) whose entries add up to 1 (Example 9.15).`];
        return { ok: "info", title: "The steady state (you gave no answer, so nothing was checked)", lines };
    }
    const S = parseVector(sText);
    if (S.length !== n) return { ok: false, title: "Wrong number of entries", lines: [`\\(\\vec{S}\\) has one entry for each of the ${n} states; yours has ${S.length}.`] };
    const TS = mulVec(T, S);
    const fixed = vecEqual(TS, S);
    const sum = S.reduce((s, x) => s.add(x), ZERO);
    const neg = S.map((x, i) => (x.n < 0n ? i : -1)).filter((i) => i >= 0);
    const lines = [
        neg.length ? `✗ Entr${neg.length > 1 ? "ies" : "y"} ${listWords(neg.map((i) => String(i + 1)))} ${neg.length > 1 ? "are" : "is"} negative; a probability vector has no negative entries.` : "✓ No entry is negative.",
        sum.eq(ONE) ? "✓ The entries add up to 1." : `✗ The entries add up to \\(${sum.tex()}\\), not 1.`,
        fixed ? "✓ \\(T\\vec{S} = \\vec{S}\\)." : `✗ \\(T\\vec{S} = ${texVector(TS)}\\), not \\(\\vec{S}\\): a steady state solves \\((T - I)\\vec{S} = \\vec{0}\\) (Example 9.15).`,
    ];
    if (fixed && sum.eq(ONE) && !neg.length) return { ok: true, title: "Correct", lines: [...lines, "\\(\\vec{S}\\) is a probability vector with \\(T\\vec{S} = \\vec{S}\\) (Theorem 9.14)."] };
    // What to do next.  Never a division by 0, and never "divide by the sum"
    // for a vector whose entries have both signs (that cannot fix it).
    if (fixed) {
        if (isZeroVec(S)) lines.push("The zero vector is fixed by every \\(T\\), but it is not a probability vector: take a nonzero solution of \\((T - I)\\vec{S} = \\vec{0}\\) and divide it by the sum of its entries.");
        else if (!neg.length) lines.push(`Divide by the sum \\(${sum.tex()}\\): a multiple of a fixed vector is still fixed, and then the entries add up to 1.`);
        else if (S.every((x) => x.n <= 0n)) lines.push("No entry is positive: change all the signs (a multiple of a fixed vector is still fixed), then divide by the sum of the entries.");
        else lines.push("Your entries have both signs, and no multiple of such a vector is a probability vector: look for a solution of \\((T - I)\\vec{S} = \\vec{0}\\) with no negative entries, then divide it by the sum of its entries.");
    }
    return { ok: false, title: fixed ? "Not a probability vector" : "Not a steady state", lines };
}

// The projection of b onto Span{w1, ..., wk} (any spanning vectors).
export function projectOnto(ws, b) {
    const n = lengthOf(b);
    ws.forEach((w, i) => { if (lengthOf(w) !== n) throw new ProblemError(`Vector ${i + 1} of \\(W\\) has ${entries(w.length)}; \\(\\vec{b}\\) has ${entries(n)}.`); });
    const basis = [];
    for (const w of ws) if (rankOf([...basis, w]) > basis.length) basis.push(w);
    if (!basis.length) return b.map(() => ZERO);
    const A = columns(basis);
    const At = transpose(A);
    const x = solve(mulMat(At, A), mulVec(At, b)).particular;
    return mulVec(A, x);
}

// The projection of b onto W = Span{w1, ..., wk}: p is right exactly when p
// is in W and b - p is orthogonal to W (Theorem 10.69).  The two conditions
// are checked and reported separately.
export function checkProjection(wText, bText, pText) {
    const ws = parseVectors(wText);
    if (!ws.length) throw new InputError("Give the spanning vectors of \\(W\\), one per line.");
    const b = parseVector(bText);
    if (ws.some((w) => w.length !== b.length)) throw new ProblemError(`The spanning vectors of \\(W\\) and \\(\\vec{b}\\) must have the same number of entries; \\(\\vec{b}\\) has ${b.length}.`);
    const truth = projectOnto(ws, b);
    const perp = sub(b, truth);
    if (!String(pText || "").trim()) return { ok: "info", title: "The projection (you gave no answer, so nothing was checked)", lines: [`\\(\\vec{b}_{\\parallel} = ${texVector(truth)}\\) and \\(\\vec{b}_{\\perp} = ${texVector(perp)}\\) (Theorem 10.69).`] };
    const p = parseVector(pText);
    if (p.length !== b.length) return { ok: false, title: "Wrong number of entries", lines: [`The projection of \\(\\vec{b}\\) is a vector of the same space as \\(\\vec{b}\\), with ${entries(b.length)}; yours has ${p.length}.`] };
    const inW = solve(columns(ws), p).consistent;
    const r = sub(b, p);
    const notOrth = ws.map((w, i) => (dot(r, w).isZero() ? -1 : i)).filter((i) => i >= 0);
    const ok = inW && !notOrth.length;
    // The two conditions say exactly that p is the projection.
    if (ok !== vecEqual(p, truth)) throw new CompanionError("The projection check disagrees with the projection it computed.");
    const lines = [
        inW ? "✓ \\(\\vec{p}\\) is in \\(W\\): it is a combination of the spanning vectors." : "✗ \\(\\vec{p}\\) is not in \\(W\\): it is not a combination of the spanning vectors.",
        notOrth.length
            ? `✗ \\(\\vec{b} - \\vec{p} = ${texVector(r)}\\) is not orthogonal to \\(W\\): its dot product with \\(\\vec{w}_${notOrth[0] + 1}\\) is \\(${dot(r, ws[notOrth[0]]).tex()}\\), not 0.`
            : `✓ \\(\\vec{b} - \\vec{p} = ${texVector(r)}\\) is orthogonal to every spanning vector of \\(W\\).`,
    ];
    if (ok) return { ok: true, title: "Correct", lines: [...lines, "So \\(\\vec{p}\\) is the orthogonal projection of \\(\\vec{b}\\) onto \\(W\\) (Theorem 10.69)."] };
    const orthWs = ws.every((w, i) => ws.every((v, j) => i === j || dot(w, v).isZero()));
    lines.push(orthWs ? "With an orthogonal basis, add the projections onto each vector (Theorem 10.62)." : "The formula of Theorem 10.62 needs an orthogonal basis: run Gram–Schmidt first, or solve the normal equations.");
    return { ok: false, title: "Not quite", lines };
}

// Gram–Schmidt with the projections subtracted one at a time (Algorithm 10.79).
function gramSchmidt(vs) {
    const ws = [];
    for (const v of vs) {
        let w = v;
        for (const u of ws) w = sub(w, scale(dot(v, u).div(dot(u, u)), u));
        ws.push(w);
    }
    return ws;
}

// The problem is checked first: original vectors of one size, linearly
// independent.  Then the answer: as many vectors, of the same size, nonzero,
// pairwise orthogonal, with each w_k in Span{v_1, ..., v_k}; for independent
// v's these say exactly that Span{w_1..w_k} = Span{v_1..v_k} for every k.
export function checkGramSchmidt(vText, wText) {
    const vs = parseVectors(vText);
    if (!vs.length) throw new InputError("Give the original vectors, one per line.");
    const n = vs[0].length;
    if (vs.some((v) => v.length !== n)) throw new ProblemError("The original vectors must all have the same number of entries: they are vectors of one space \\(\\mathbb{R}^n\\).");
    if (rankOf(vs) < vs.length) throw new ProblemError("The original vectors are linearly dependent. Gram–Schmidt starts from linearly independent vectors (Algorithm 10.79); with dependent ones some \\(\\vec{w}_k\\) would be \\(\\vec{0}\\).");
    if (!String(wText || "").trim()) return { ok: "info", title: "Gram–Schmidt (you gave no answer, so nothing was checked)", lines: [`${gramSchmidt(vs).map((w, i) => `\\(\\vec{w}_${i + 1} = ${texVector(w)}\\)`).join(", ")} (Algorithm 10.79); nonzero multiples of them are fine too (Remark 10.87).`] };
    const ws = parseVectors(wText);
    const k = vs.length;
    const sized = ws.map((w, i) => (w.length === n ? -1 : i)).filter((i) => i >= 0);
    if (sized.length) return { ok: false, title: "Your vectors have the wrong size", lines: [`The original vectors are in \\(\\mathbb{R}^${n}\\), so the \\(\\vec{w}\\)'s have ${entries(n)} too; vector${sized.length > 1 ? "s" : ""} ${listWords(sized.map((i) => String(i + 1)))} of yours ${sized.length > 1 ? "do" : "does"} not.`] };
    if (ws.length !== k) return { ok: false, title: "Wrong number of vectors", lines: [`Gram–Schmidt turns ${k} independent vectors into ${k} orthogonal ones; you gave ${ws.length}.`] };
    const zero = ws.findIndex((w) => isZeroVec(w));
    if (zero >= 0) return { ok: false, title: "A zero vector", lines: [`\\(\\vec{w}_${zero + 1} = \\vec{0}\\). An orthogonal set has no zero vector (Definition 10.45), and Gram–Schmidt on independent vectors never gives one: check that step.`] };
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
        const d = dot(ws[i], ws[j]);
        if (!d.isZero()) return { ok: false, title: "Not orthogonal", lines: [`\\(\\vec{w}_${i + 1} \\cdot \\vec{w}_${j + 1} = ${d.tex()}\\), not 0.`] };
    }
    for (let j = 0; j < k; j++) {
        if (rankOf([...vs.slice(0, j + 1), ws[j]]) > j + 1) return { ok: false, title: "Not the same span", lines: [`\\(\\vec{w}_${j + 1}\\) is not in \\(\\operatorname{Span}\\{\\vec{v}_1, \\ldots, \\vec{v}_${j + 1}\\}\\) (Theorem 10.84): subtract projections of \\(\\vec{v}_${j + 1}\\), do not replace it.`] };
    }
    return { ok: true, title: "Correct", lines: ["Your vectors are orthogonal, nonzero, and each \\(\\vec{w}_k\\) lies in \\(\\operatorname{Span}\\{\\vec{v}_1, \\ldots, \\vec{v}_k\\}\\), so they span the same subspaces as the \\(\\vec{v}\\)'s (Theorem 10.84). Multiples of the vectors of Algorithm 10.79 are fine (Remark 10.87)."] };
}

export function checkLeastSquares(aText, bText, xText) {
    const A = parseMatrix(aText);
    const [m, n] = shape(A);
    const b = parseVector(bText);
    if (b.length !== m) throw new ProblemError(`\\(\\vec{b}\\) needs ${entries(m)}, one for each row of \\(A\\); it has ${b.length}.`);
    const At = transpose(A);
    const N = mulMat(At, A), r = mulVec(At, b);
    const sol = solve(N, r);
    if (!String(xText || "").trim()) return { ok: "info", title: "A least-squares solution (you gave no answer, so nothing was checked)", lines: [`The normal equations \\(A^TA\\vec{x} = A^T\\vec{b}\\) (Definition 10.105) give \\(\\vec{x}_* = ${texVector(sol.particular)}\\)${sol.basis.length ? ", plus any solution of \\(A\\vec{x} = \\vec{0}\\) (the columns are dependent)" : ""}.`] };
    const x = parseVector(xText);
    if (x.length !== n) return { ok: false, title: "Wrong number of entries", lines: [`\\(\\vec{x}_*\\) has one entry for each of the ${n} columns of \\(A\\); yours has ${x.length}.`] };
    const residual = sub(b, mulVec(A, x));
    if (isZeroVec(mulVec(At, residual))) return { ok: true, title: "Correct", lines: [`\\(A^TA\\vec{x}_* = A^T\\vec{b}\\): the residual \\(${texVector(residual)}\\) is orthogonal to the columns of \\(A\\).`] };
    return { ok: false, title: "Not quite", lines: [`\\(A^TA\\vec{x} = ${texVector(mulVec(N, x))}\\), but \\(A^T\\vec{b} = ${texVector(r)}\\). Here \\(A^TA = ${texMatrix(N)}\\).`] };
}

// ---------------------------------------------- more practice problems

// A random n x n integer matrix with determinant ±1 (so its inverse is an
// integer matrix too), with small entries.
function unimodular(r, n, limit = 6) {
    for (let tries = 0; tries < 200; tries++) {
        let M = identity(n);
        for (let k = 0; k < n + 2; k++) {
            const i = randInt(r, 0, n - 1);
            let j = randInt(r, 0, n - 1);
            if (j === i) j = (i + 1) % n;
            const c = pick(r, [-2, -1, 1, 2]);
            M = M.map((row, a) => (a === i ? row.map((x, b) => x.add(M[j][b].mul(Q.of(c)))) : row));
        }
        if (r() < 0.3) { const i = randInt(r, 0, n - 1), j = (i + 1) % n; [M[i], M[j]] = [M[j], M[i]]; }
        const inv = inverse(M);
        const small = (X) => X.every((row) => row.every((x) => Math.abs(x.toNumber()) <= limit));
        if (small(M) && small(inv) && M.some((row, i) => row.some((x, j) => i !== j && !x.isZero()))) return M;
    }
    return identity(n);
}
const randVec = (r, n, lo = -3, hi = 3) => Array.from({ length: n }, () => Q.of(randInt(r, lo, hi)));
const nonzeroVec = (r, n, lo = -3, hi = 3) => { for (;;) { const v = randVec(r, n, lo, hi); if (!isZeroVec(v)) return v; } };
const texVecs = (vs, name = "v") => vs.map((v, i) => `\\(\\vec{${name}}_${i + 1} = ${texVector(v)}\\)`).join(", ");
const VECTORS_HELP = "one vector per line, as in (1, 2, 3)";
// A check that cannot read the answer lets the InputError through (so the
// page reports a format problem and does not count it).  Any other failure
// is an error in the companion: it is reported as one, never as a verdict on
// the student's work, and not counted.  A verdict is always [true or false,
// a message].
export const safe = (f) => (ans) => {
    let verdict;
    try { verdict = f(ans); } catch (error) {
        if (error.name === "InputError") throw error;
        throw new CompanionError("The companion could not check this answer. The error is in the companion, not in your work, and the attempt was not counted.", error);
    }
    if (!Array.isArray(verdict) || typeof verdict[0] !== "boolean" || typeof verdict[1] !== "string") throw new CompanionError("The companion could not check this answer (it gave no verdict); the attempt was not counted.");
    return verdict;
};

// The verdict of a "Check my work" check used for a practice problem: right
// only when the check says ok === true.  A check that checked nothing (no
// answer) is not a verdict, so it is not counted.
function verdictOf(res) {
    if (res.ok === true) return [true, "Correct."];
    if (res.ok === false) return [false, res.lines.join(" ")];
    throw new InputError(`${res.title}.`);
}

const MORE = {
    rref(r) {
        const [m, n] = pick(r, [[3, 4], [3, 3], [2, 4], [3, 4]]);
        const rank = randInt(r, Math.max(1, Math.min(m, n) - 1), Math.min(m, n));
        const A = matrixOfRank(r, m, n, rank) || randomMatrix(r, m, n);
        const R = rref(A).R;
        return {
            prompt: `Row reduce \\(A = ${texMatrix(A)}\\) to reduced row-echelon form.`,
            inputs: [{ name: "R", label: `Your reduced row-echelon form (${m} rows)`, type: "matrix", rows: m, cols: n }],
            check: safe((ans) => {
                const M = parseMatrix(ans.R);
                if (shape(M).join() !== [m, n].join()) return [false, `Your matrix is ${sizeTex(M)}; the reduced row-echelon form of \\(A\\) has the size of \\(A\\), \\(${m} \\times ${n}\\).`];
                if (equal(M, R)) return [true, "Correct."];
                if (!isRREF(M)) return [false, isREF(M) ? "Your matrix is in row-echelon form but not reduced: make each leading entry 1 and clear the entries above it (Algorithm 1.38, step 5)." : "Your matrix is not in row-echelon form yet (Definition 1.30)."];
                return [false, "Your matrix is in reduced form but not row equivalent to A: there is an arithmetic slip (Theorem 1.34: the reduced form is unique)."];
            }),
            solution: [`\\(A \\sim ${texMatrix(R)}\\), with pivots in column${rref(A).pivots.length > 1 ? "s" : ""} ${listWords(rref(A).pivots.map((c) => String(c + 1)))}.`],
            answer: { R: plainMatrix(R) },
            data: { A },
            related: "eg-infinitely-many-rr",
        };
    },
    solve(r) {
        const n = 3, m = 3;
        const rank = pick(r, [2, 3, 3, 2]);
        const A = matrixOfRank(r, m, n, rank) || randomMatrix(r, m, n);
        const consistent = rank === 3 || r() < 0.65;
        let b;
        for (let t = 0; t < 50; t++) {
            b = consistent ? mulVec(A, randVec(r, n, -2, 2)) : randVec(r, m, -4, 4);
            if (solve(A, b).consistent === consistent) break;
        }
        const sol = solve(A, b);
        const aug = A.map((row, i) => [...row, b[i]]);
        aug.bar = n;
        return {
            prompt: `Solve the system with augmented matrix \\(${texMatrix(aug)}\\) in the variables \\(x_1, x_2, x_3\\). If it has infinitely many solutions, give one solution and the direction vectors (one for each free variable).`,
            inputs: [
                { name: "cons", label: "Consistent?", type: "yesno" },
                { name: "p", label: "A solution \\((x_1, x_2, x_3)\\), if consistent", type: "vector", optional: true },
                { name: "dirs", label: `Direction vectors, if there are free variables: ${VECTORS_HELP}`, type: "vectors", optional: true },
            ],
            check: safe((ans) => {
                const gaveP = String(ans.p || "").trim() !== "", gaveDirs = String(ans.dirs || "").trim() !== "";
                if ((ans.cons === "yes") !== sol.consistent) return [false, sol.consistent ? "Not quite: the reduced form has no row \\([0 \\ 0 \\ 0 \\mid d]\\) with \\(d \\neq 0\\)." : "Not quite: row reduction gives a row \\([0 \\ 0 \\ 0 \\mid d]\\) with \\(d \\neq 0\\) (Remark 1.44)."];
                if (!sol.consistent) return gaveP || gaveDirs ? [false, "Right, the system is inconsistent, but you also gave a solution, and the two contradict each other. Leave the solution empty when there is none."] : [true, "Correct: the system is inconsistent."];
                if (!gaveP) return [false, "Right, it is consistent. Now give a solution."];
                const res = checkSolution(plainAug(aug), ans.p, ans.dirs);
                if (res.ok !== true) return verdictOf(res);
                if (sol.basis.length && !gaveDirs) return [false, "Your vector is a solution, but there are free variables: give the direction vectors too."];
                return [true, "Correct."];
            }),
            solution: sol.consistent
                ? [`The reduced form is \\(${texMatrix(Object.assign(rref(aug).R, { bar: n }))}\\).`,
                   sol.basis.length ? `\\(\\vec{x} = ${texVector(sol.particular)} + ${sol.basis.map((v, i) => `t_${i + 1}${texVector(v)}`).join(" + ")}\\) (Theorem 1.52, one parameter for each free variable).` : `The unique solution is \\(${texVector(sol.particular)}\\).`]
                : [`The reduced form \\(${texMatrix(Object.assign(rref(aug).R, { bar: n }))}\\) has a row \\(\\left[\\,0\\;0\\;0 \\mid 1\\,\\right]\\): no solution.`],
            answer: { cons: sol.consistent ? "yes" : "no", p: sol.consistent ? fmtVec(sol.particular) : "", dirs: sol.consistent ? sol.basis.map((v) => `(${fmtVec(v)})`).join("\n") : "" },
            data: { A, b },
            related: sol.consistent ? (sol.basis.length ? "eg-infinitely-many-rr" : "eg-unique-solution") : "eg-no-solution-rr",
        };
    },
    span(r) {
        const k = pick(r, [2, 2, 3]);
        const vs = Array.from({ length: k }, () => nonzeroVec(r, 3, -2, 3));
        const inside = r() < 0.6;
        let b;
        for (let t = 0; t < 60; t++) {
            b = inside ? mulVec(columns(vs), randVec(r, k, -2, 2)) : randVec(r, 3, -4, 4);
            if (!isZeroVec(b) && solve(columns(vs), b).consistent === inside) break;
        }
        const sol = solve(columns(vs), b);
        return {
            prompt: `Let ${texVecs(vs)} and \\(\\vec{b} = ${texVector(b)}\\). Is \\(\\vec{b}\\) in \\(\\operatorname{Span}\\{${vs.map((_, i) => `\\vec{v}_${i + 1}`).join(", ")}\\}\\)? If it is, give weights that write \\(\\vec{b}\\) as a linear combination.`,
            inputs: [{ name: "ins", label: "In the span?", type: "yesno" }, { name: "w", label: `The weights (${k} numbers), if it is`, type: "vector", optional: true }],
            check: safe((ans) => {
                const res = checkSpan(vs.map((v) => `(${fmtVec(v)})`).join("\n"), fmtVec(b), ans.ins === "yes", ans.w);
                if (res.ok !== true) return verdictOf(res);
                if (sol.consistent && !String(ans.w || "").trim()) return [false, "Right, it is in the span. Now give the weights."];
                return [true, "Correct."];
            }),
            solution: sol.consistent
                ? [`Row reducing \\(\\left[\\,${vs.map((_, i) => `\\vec{v}_${i + 1}`).join("\\;")} \\mid \\vec{b}\\,\\right]\\) gives a consistent system; one solution is \\(${sumTex(sol.particular.map((c, i) => [c, `\\vec{v}_${i + 1}`]), "\\vec{0}")} = \\vec{b}\\)${sol.basis.length ? " (there are others, since the vectors are dependent)" : ""}.`]
                : ["Row reducing the augmented matrix gives a row \\(\\left[\\,0 \\cdots 0 \\mid d\\,\\right]\\) with \\(d \\neq 0\\), so \\(\\vec{b}\\) is not in the span (Remark 2.16)."],
            answer: { ins: sol.consistent ? "yes" : "no", w: sol.consistent ? fmtVec(sol.particular) : "" },
            data: { vs, b },
            related: "eg-same-span-more-ways",
        };
    },
    independence(r) {
        const n = 3, k = pick(r, [2, 3, 3, 4]);
        const dependent = k > n || r() < 0.5;
        let vs;
        for (let t = 0; t < 100; t++) {
            vs = Array.from({ length: k }, () => nonzeroVec(r, n, -2, 3));
            if (dependent && k <= n) {
                const c = randVec(r, k - 1, -2, 2);
                vs[k - 1] = mulVec(columns(vs.slice(0, k - 1)), c);
                if (isZeroVec(vs[k - 1])) continue;
            }
            if ((rankOf(vs) < k) === dependent) break;
        }
        const sol = solve(columns(vs), null);
        return {
            prompt: `Is the set \\(\\{${vs.map((_, i) => `\\vec{v}_${i + 1}`).join(", ")}\\}\\) linearly independent, where ${texVecs(vs)}? If it is dependent, give weights, not all zero, with \\(${vs.map((_, i) => `c_${i + 1}\\vec{v}_${i + 1}`).join(" + ")} = \\vec{0}\\).`,
            inputs: [{ name: "ind", label: "Linearly independent?", type: "yesno" }, { name: "w", label: `Weights (${k} numbers), if dependent`, type: "vector", optional: true }],
            check: safe((ans) => {
                const res = checkIndependence(vs.map((v) => `(${fmtVec(v)})`).join("\n"), ans.ind === "yes", ans.w);
                if (res.ok !== true) return verdictOf(res);
                if (!(ans.ind === "yes") && !String(ans.w || "").trim()) return [false, "Right, it is dependent. Now give a nontrivial relation."];
                return [true, "Correct."];
            }),
            solution: rankOf(vs) === k
                ? [`The matrix \\(\\left[\\,${vs.map((_, i) => `\\vec{v}_${i + 1}`).join("\\;")}\\,\\right]\\) has a pivot in every column, so \\(A\\vec{x} = \\vec{0}\\) has only the trivial solution (Theorem 2.44).`]
                : [`${k > n ? `There are ${k} vectors in \\(\\mathbb{R}^${n}\\) (Theorem 2.47). ` : ""}A column without a pivot gives a nontrivial solution, such as the weights \\((${fmtVec(sol.basis[0])})\\).`],
            answer: { ind: rankOf(vs) === k ? "yes" : "no", w: rankOf(vs) === k ? "" : fmtVec(sol.basis[0]) },
            data: { vs },
            related: "eg-independence-by-definition",
        };
    },
    product(r) {
        const [m, n, q] = pick(r, [[2, 3, 2], [2, 2, 3], [3, 2, 2], [2, 3, 3]]);
        const A = randomMatrix(r, m, n), B = randomMatrix(r, n, q);
        const C = mulMat(A, B);
        return {
            prompt: `Compute \\(AB\\) for \\(A = ${texMatrix(A)}\\) and \\(B = ${texMatrix(B)}\\).`,
            inputs: [{ name: "C", label: `Your product (\\(${m} \\times ${q}\\))`, type: "matrix", rows: m, cols: q }],
            check: safe((ans) => verdictOf(checkMatMul(plainMatrix(A), plainMatrix(B), ans.C))),
            solution: [`\\(AB = ${texMatrix(C)}\\): column \\(j\\) of \\(AB\\) is \\(A\\) times column \\(j\\) of \\(B\\) (Definition 4.13).`],
            answer: { C: plainMatrix(C) },
            data: { A, B },
            related: "eg-product-by-columns",
        };
    },
    inverse(r) {
        const n = pick(r, [2, 3, 3]);
        const singular = r() < 0.25;
        const A = singular ? (matrixOfRank(r, n, n, n - 1) || randomMatrix(r, n, n)) : unimodular(r, n);
        const inv = inverse(A);
        return {
            prompt: `Is \\(A = ${texMatrix(A)}\\) invertible? If it is, find \\(A^{-1}\\).`,
            inputs: [{ name: "inv", label: "Invertible?", type: "yesno" }, { name: "B", label: "\\(A^{-1}\\), if invertible", type: "matrix", optional: true, rows: n, cols: n }],
            check: safe((ans) => {
                if ((ans.inv === "yes") !== !!inv) return [false, inv ? "Not quite: \\(A\\) row reduces to \\(I\\)." : "Not quite: row reducing \\(A\\) leaves a row of zeros, so \\(A\\) is not invertible (Theorem 4.43)."];
                const gaveB = String(ans.B || "").trim() !== "";
                if (!inv) return gaveB ? [false, "Right, \\(A\\) is not invertible, but you also gave an inverse, and the two contradict each other. Leave the inverse empty when there is none."] : [true, "Correct: \\(A\\) is not invertible."];
                if (!gaveB) return [false, "Right, it is invertible. Now give its inverse."];
                return verdictOf(checkInverse(plainMatrix(A), ans.B));
            }),
            solution: inv ? [`Row reducing \\(\\left[\\,A \\mid I\\,\\right]\\) gives \\(\\left[\\,I \\mid A^{-1}\\,\\right]\\) with \\(A^{-1} = ${texMatrix(inv)}\\) (Algorithm 4.40).`] : [`The reduced form of \\(A\\) is \\(${texMatrix(rref(A).R)}\\), not \\(I\\), so \\(A\\) is not invertible (Theorem 4.43).`],
            answer: { inv: inv ? "yes" : "no", B: inv ? plainMatrix(inv) : "" },
            data: { A },
            related: n === 2 ? "eg-inversion-algorithm-2x2" : "eg-inversion-algorithm-3x3",
        };
    },
    bases(r) {
        const [m, n] = pick(r, [[3, 4], [3, 3], [3, 5]]);
        const rank = randInt(r, 1, Math.min(m, n) - 1);
        const A = matrixOfRank(r, m, n, rank) || randomMatrix(r, m, n);
        const a = analyze(A);
        const colBasis = a.pivots.map((c) => A.map((row) => row[c]));
        return {
            prompt: `Let \\(A = ${texMatrix(A)}\\). Find \\(\\operatorname{rank} A\\), a basis of \\(\\operatorname{Col} A\\), and a basis of \\(\\operatorname{Nul} A\\).`,
            inputs: [
                { name: "rank", label: "\\(\\operatorname{rank} A\\)", type: "number" },
                { name: "col", label: `A basis of \\(\\operatorname{Col} A\\): ${VECTORS_HELP}`, type: "vectors" },
                { name: "nul", label: `A basis of \\(\\operatorname{Nul} A\\): ${VECTORS_HELP}`, type: "vectors" },
            ],
            check: safe((ans) => {
                const rk = Q.parse(ans.rank);
                if (!rk.eq(Q.of(a.rank))) return [false, "The rank is the number of pivots (Observation 5.28)."];
                const c = checkBasis(plainMatrix(A), "col", ans.col), nn = checkBasis(plainMatrix(A), "nul", ans.nul);
                if (c.ok !== true) return [false, "\\(\\operatorname{Col} A\\): " + c.lines.join(" ")];
                if (nn.ok !== true) return [false, "\\(\\operatorname{Nul} A\\): " + nn.lines.join(" ")];
                return [true, `Correct: \\(\\operatorname{rank} A + \\dim \\operatorname{Nul} A = ${a.rank} + ${n - a.rank} = ${n}\\) (Theorem 5.37).`];
            }),
            solution: [`\\(A \\sim ${texMatrix(a.R)}\\): rank ${a.rank}.`,
                `\\(\\operatorname{Col} A\\): the pivot columns of \\(A\\) itself, ${colBasis.map((v) => `\\(${texVector(v)}\\)`).join(", ")} (Observation 5.28).`,
                `\\(\\operatorname{Nul} A\\): the basic solutions of \\(A\\vec{x} = \\vec{0}\\), ${a.nullBasis.map((v) => `\\(${texVector(v)}\\)`).join(", ")}.`],
            answer: { rank: String(a.rank), col: colBasis.map((v) => `(${fmtVec(v)})`).join("\n"), nul: a.nullBasis.map((v) => `(${fmtVec(v)})`).join("\n") },
            data: { A },
            related: "eg-rank-column-space",
        };
    },
    determinant(r) {
        const n = pick(r, [3, 3, 3, 4]);
        let A = randomMatrix(r, n, n, -3, 3);
        if (n === 4) A = A.map((row, i) => row.map((x, j) => ((i + j) % 3 === 0 && i !== j ? ZERO : x)));
        const d = det(A);
        return {
            prompt: `Compute \\(\\det A\\) for \\(A = ${texMatrix(A)}\\).`,
            inputs: [{ name: "d", label: "\\(\\det A\\)", type: "number" }],
            check: safe((ans) => verdictOf(checkDeterminant(plainMatrix(A), ans.d))),
            solution: [`\\(\\det A = ${d.tex()}\\). Expand along a row or column with zeros (Definition 6.4), or reduce to triangular form (Theorem 6.11).`],
            answer: { d: String(d) },
            data: { A },
            related: n === 4 ? "eg-four-by-four-det" : "eg-cofactor-expansion",
        };
    },
    "det-rules"(r) {
        const n = pick(r, [2, 3, 4]);
        const dA = Q.of(pick(r, [-3, -2, -1, 2, 3])), dB = Q.of(pick(r, [-2, -1, 2, 3, 4]));
        const c = Q.of(pick(r, [-2, -1, 2, 3]));
        // -1 times A is written -A; a negative factor raised to a power is
        // written in parentheses, (-2)^3, not -2^3 (which is -(2^3)).
        const k = c.eq(Q.of(-1)) ? "-" : c.tex();
        const power = `${c.n < 0n ? `(${c.tex()})` : c.tex()}^${n}`;
        const forms = [
            [`\\det(${k}A)`, new Q(c.n ** BigInt(n)).mul(dA), `Theorem 6.14: \\(\\det(kA) = k^${n}\\det A\\), so the factor is \\(${power}\\).`],
            [`\\det(A^TB)`, dA.mul(dB), "Theorems 6.19 and 6.21."],
            [`\\det(AB^{-1})`, dA.div(dB), "Theorem 6.19 and Corollary 6.20."],
            [`\\det(A^2B^T)`, dA.mul(dA).mul(dB), "Theorems 6.19 and 6.21."],
            [`\\det(${k}A^{-1}B)`, new Q(c.n ** BigInt(n)).mul(dB).div(dA), `Theorem 6.14 (the factor \\(${power}\\)), Corollary 6.20 and Theorem 6.19.`],
        ];
        const form = pick(r, forms);
        const [expr, val, why] = form;
        return {
            prompt: `\\(A\\) and \\(B\\) are \\(${n} \\times ${n}\\) matrices with \\(\\det A = ${dA.tex()}\\) and \\(\\det B = ${dB.tex()}\\). Find \\(${expr}\\).`,
            inputs: [{ name: "d", label: "Its value (a fraction is fine)", type: "number" }],
            check: safe((ans) => (Q.parse(ans.d).eq(val) ? [true, "Correct."] : [false, `Not quite. Split the product and use the rules: ${why}`])),
            solution: [`\\(${expr} = ${val.tex()}\\). ${why}`],
            answer: { d: String(val) },
            data: { n, dA, dB, c, form: forms.indexOf(form) },
            related: "eg-det-big-expression",
        };
    },
    coordinates(r) {
        const n = pick(r, [2, 2, 3]);
        const P = unimodular(r, n, 4);
        const bs = P[0].map((_, j) => P.map((row) => row[j]));
        const c = randVec(r, n, -3, 3);
        const x = mulVec(P, c);
        return {
            prompt: `Let \\(\\mathcal{B} = \\{${bs.map((_, i) => `\\vec{b}_${i + 1}`).join(", ")}\\}\\) with ${texVecs(bs, "b")}, a basis of \\(\\mathbb{R}^${n}\\). Find \\([\\vec{x}]_{\\mathcal{B}}\\) for \\(\\vec{x} = ${texVector(x)}\\).`,
            inputs: [{ name: "c", label: `The coordinates (${n} numbers)`, type: "vector" }],
            check: safe((ans) => verdictOf(checkCoordinates(bs.map((v) => `(${fmtVec(v)})`).join("\n"), fmtVec(x), ans.c))),
            solution: [`Solve \\(${bs.map((_, i) => `c_${i + 1}\\vec{b}_${i + 1}`).join(" + ")} = \\vec{x}\\), that is, row reduce \\(\\left[\\,${bs.map((_, i) => `\\vec{b}_${i + 1}`).join("\\;")} \\mid \\vec{x}\\,\\right]\\) (Corollary 7.28): \\([\\vec{x}]_{\\mathcal{B}} = ${texVector(c)}\\).`],
            answer: { c: fmtVec(c) },
            data: { bs, x },
            related: "eg-change-of-basis-three-ways",
        };
    },
    "change-of-basis"(r) {
        const B1 = unimodular(r, 2, 4), B2 = unimodular(r, 2, 4);
        const P = mulMat(inverse(B2), B1);
        const u = [0, 1].map((j) => B1.map((row) => row[j])), v = [0, 1].map((j) => B2.map((row) => row[j]));
        return {
            prompt: `In \\(\\mathbb{R}^2\\) let \\(\\mathcal{B}_1 = \\{\\vec{u}_1, \\vec{u}_2\\}\\) and \\(\\mathcal{B}_2 = \\{\\vec{v}_1, \\vec{v}_2\\}\\) with ${texVecs(u, "u")}, ${texVecs(v, "v")}. Find \\(P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}\\).`,
            inputs: [{ name: "P", label: "Your \\(2 \\times 2\\) matrix", type: "matrix", rows: 2, cols: 2 }],
            check: safe((ans) => {
                const M = parseMatrix(ans.P);
                if (shape(M).join() !== "2,2") return [false, `Your matrix is ${sizeTex(M)}; a change of basis matrix of \\(\\mathbb{R}^2\\) is \\(2 \\times 2\\).`];
                if (equal(M, P)) return [true, "Correct."];
                if (equal(M, inverse(P) || [[ZERO]])) return [false, "That is \\(P_{\\mathcal{B}_1 \\leftarrow \\mathcal{B}_2}\\), the other direction (Theorem 7.32). The columns of \\(P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}\\) are the \\(\\mathcal{B}_2\\)-coordinates of \\(\\vec{u}_1, \\vec{u}_2\\)."];
                return [false, "Not quite. Row reduce \\(\\left[\\,\\vec{v}_1\\;\\vec{v}_2 \\mid \\vec{u}_1\\;\\vec{u}_2\\,\\right]\\), new basis on the left (Algorithm 7.31)."];
            }),
            solution: [`\\(\\left[\\,\\vec{v}_1\\;\\vec{v}_2 \\mid \\vec{u}_1\\;\\vec{u}_2\\,\\right] \\sim \\left[\\,I \\mid P\\,\\right]\\) with \\(P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1} = ${texMatrix(P)}\\) (Algorithm 7.31).`],
            answer: { P: plainMatrix(P) },
            data: { u, v },
            related: "eg-change-of-basis-three-ways",
        };
    },
    eigenvalues(r) {
        let l1, l2;
        do { l1 = randInt(r, -4, 5); l2 = randInt(r, -4, 5); } while (l1 === l2);
        const P = unimodular(r, 2, 3);
        const A = mulMat(mulMat(P, [[Q.of(l1), ZERO], [ZERO, Q.of(l2)]]), inverse(P));
        const tr = A[0][0].add(A[1][1]), dt = det(A);
        return {
            prompt: `Find the eigenvalues of \\(A = ${texMatrix(A)}\\).`,
            inputs: [{ name: "l", label: "The two eigenvalues, as in 2, -5", type: "vector" }],
            check: safe((ans) => {
                const ls = parseVector(ans.l).map(String).sort();
                return ls.length === 2 && ls.join() === [String(l1), String(l2)].sort().join() ? [true, "Correct."] : [false, `Not quite. Solve \\(\\det(\\lambda I - A) = ${sumTex([[ONE, "\\lambda^2"], [tr.neg(), "\\lambda"], [dt, ""]])} = 0\\) (Definition 8.11).`];
            }),
            solution: [`\\(\\det(\\lambda I - A) = ${sumTex([[ONE, "\\lambda^2"], [tr.neg(), "\\lambda"], [dt, ""]])} = ${lambdaFactor(l1)}${lambdaFactor(l2)}\\), so \\(\\lambda = ${l1}\\) and \\(\\lambda = ${l2}\\).`],
            answer: { l: `${l1}, ${l2}` },
            data: { A },
            related: "eg-characteristic-polynomial",
        };
    },
    diagonalize(r) {
        let l1, l2;
        do { l1 = randInt(r, -3, 4); l2 = randInt(r, -3, 4); } while (l1 === l2);
        const P = unimodular(r, 2, 3);
        const D = [[Q.of(l1), ZERO], [ZERO, Q.of(l2)]];
        const A = mulMat(mulMat(P, D), inverse(P));
        return {
            prompt: `Diagonalize \\(A = ${texMatrix(A)}\\): find an invertible \\(P\\) and a diagonal \\(D\\) with \\(A = PDP^{-1}\\).`,
            inputs: [{ name: "P", label: "\\(P\\) (its columns are eigenvectors)", type: "matrix", rows: 2, cols: 2 }, { name: "D", label: "\\(D\\) (the matching eigenvalues on the diagonal)", type: "matrix", rows: 2, cols: 2 }],
            check: safe((ans) => verdictOf(checkDiagonalization(plainMatrix(A), ans.P, ans.D))),
            solution: [`The eigenvalues are ${l1} and ${l2}, with eigenvectors \\(${texVector(P.map((row) => row[0]))}\\) and \\(${texVector(P.map((row) => row[1]))}\\): \\(P = ${texMatrix(P)}\\), \\(D = ${texMatrix(D)}\\). Any nonzero multiples of the eigenvectors, in either order (with \\(D\\) in the same order), work too.`],
            answer: { P: plainMatrix(P), D: plainMatrix(D) },
            data: { A },
            related: "eg-power-motivation",
        };
    },
    "steady-state"(r) {
        const dens = [2, 3, 4, 5, 10];
        const frac = () => { const d = pick(r, dens); return new Q(BigInt(randInt(r, 1, d - 1)), BigInt(d)); };
        const p = frac(), q = frac();
        const T = [[ONE.sub(p), q], [p, ONE.sub(q)]];
        const S = [q.div(p.add(q)), p.div(p.add(q))];
        return {
            prompt: `A Markov chain has transition matrix \\(T = ${texMatrix(T)}\\). Find its steady state vector.`,
            inputs: [{ name: "S", label: "The steady state (2 entries, fractions are fine)", type: "vector" }],
            check: safe((ans) => verdictOf(checkSteadyState(plainMatrix(T), ans.S))),
            solution: [`\\(T\\) is regular and stochastic, so it has a unique steady state (Theorem 9.13). Solving \\((T - I)\\vec{S} = \\vec{0}\\) and scaling so that the entries add up to 1 gives \\(\\vec{S} = ${texVector(S)}\\) (Theorem 9.14).`],
            answer: { S: fmtVec(S) },
            data: { T },
            related: "eg-steady-state-alice",
        };
    },
    projection(r) {
        const n = pick(r, [2, 3, 3]);
        const w = nonzeroVec(r, n, -2, 3), b = nonzeroVec(r, n, -3, 4);
        const c = dot(b, w).div(dot(w, w));
        const p = scale(c, w);
        return {
            prompt: `Let \\(\\vec{w} = ${texVector(w)}\\) and \\(\\vec{b} = ${texVector(b)}\\). Find \\(\\vec{b}_{\\parallel}\\), the orthogonal projection of \\(\\vec{b}\\) onto the line spanned by \\(\\vec{w}\\).`,
            inputs: [{ name: "p", label: `The projection (${n} entries, fractions are fine)`, type: "vector" }],
            check: safe((ans) => {
                const res = checkProjection(`(${fmtVec(w)})`, fmtVec(b), ans.p);
                if (res.ok !== false) return verdictOf(res);
                return [false, `${res.lines.slice(0, 2).join(" ")} \\(\\vec{b}_{\\parallel} = \\dfrac{\\vec{b} \\cdot \\vec{w}}{\\vec{w} \\cdot \\vec{w}}\\,\\vec{w}\\) (Example 10.59).`];
            }),
            solution: [`\\(\\vec{b} \\cdot \\vec{w} = ${dot(b, w).tex()}\\) and \\(\\vec{w} \\cdot \\vec{w} = ${dot(w, w).tex()}\\), so \\(\\vec{b}_{\\parallel} = ${c.tex()}\\,\\vec{w} = ${texVector(p)}\\).`],
            answer: { p: fmtVec(p) },
            data: { w, b },
            related: "eg-projecting-onto-line-r3",
        };
    },
    "gram-schmidt"(r) {
        let v1, v2;
        for (;;) { v1 = nonzeroVec(r, 3, -2, 2); v2 = nonzeroVec(r, 3, -2, 3); if (rankOf([v1, v2]) === 2 && !dot(v1, v2).isZero()) break; }
        const w2 = sub(v2, scale(dot(v2, v1).div(dot(v1, v1)), v1));
        return {
            prompt: `Apply Gram–Schmidt to \\(\\vec{v}_1 = ${texVector(v1)}\\) and \\(\\vec{v}_2 = ${texVector(v2)}\\) to get an orthogonal basis \\(\\{\\vec{w}_1, \\vec{w}_2\\}\\) of their span.`,
            inputs: [{ name: "w", label: `\\(\\vec{w}_1\\) and \\(\\vec{w}_2\\): ${VECTORS_HELP} (a multiple of \\(\\vec{w}_2\\) is fine)`, type: "vectors" }],
            check: safe((ans) => {
                const ws = parseVectors(ans.w);
                if (ws.length !== 2) return [false, `Give two vectors, one per line; you gave ${ws.length}.`];
                if (ws.some((u) => u.length !== 3)) return [false, "Each of your vectors needs 3 entries, like \\(\\vec{v}_1\\) and \\(\\vec{v}_2\\)."];
                if (!isMultiple(ws[0], v1)) return [false, "Gram–Schmidt keeps the first vector: \\(\\vec{w}_1 = \\vec{v}_1\\) (Algorithm 10.79)."];
                return verdictOf(checkGramSchmidt(`(${fmtVec(v1)})\n(${fmtVec(v2)})`, ans.w));
            }),
            solution: [`\\(\\vec{w}_1 = \\vec{v}_1\\), and \\(\\vec{w}_2 = \\vec{v}_2 - \\dfrac{\\vec{v}_2 \\cdot \\vec{w}_1}{\\vec{w}_1 \\cdot \\vec{w}_1}\\vec{w}_1 = \\vec{v}_2 - ${dot(v2, v1).div(dot(v1, v1)).tex()}\\,\\vec{w}_1 = ${texVector(w2)}\\) (Algorithm 10.79).`],
            answer: { w: `(${fmtVec(v1)})\n(${fmtVec(w2)})` },
            data: { v1, v2 },
            related: "eg-gram-schmidt-r3",
        };
    },
    "least-squares"(r) {
        let A;
        for (;;) { A = randomMatrix(r, 3, 2, -2, 3); if (rref(A).rank === 2) break; }
        let b;
        for (;;) { b = randVec(r, 3, -3, 4); if (!solve(A, b).consistent) break; }
        const At = transpose(A);
        const x = solve(mulMat(At, A), mulVec(At, b)).particular;
        return {
            prompt: `The system \\(A\\vec{x} = \\vec{b}\\) with \\(A = ${texMatrix(A)}\\) and \\(\\vec{b} = ${texVector(b)}\\) is inconsistent. Find its least-squares solution \\(\\vec{x}_*\\).`,
            inputs: [{ name: "x", label: "\\(\\vec{x}_*\\) (2 entries, fractions are fine)", type: "vector" }],
            check: safe((ans) => verdictOf(checkLeastSquares(plainMatrix(A), fmtVec(b), ans.x))),
            solution: [`\\(A^TA = ${texMatrix(mulMat(At, A))}\\) and \\(A^T\\vec{b} = ${texVector(mulVec(At, b))}\\); the normal equations give \\(\\vec{x}_* = ${texVector(x)}\\) (Theorem 10.106).`],
            answer: { x: fmtVec(x) },
            data: { A, b },
            related: "eg-least-squares-second",
        };
    },
};

// An augmented matrix [A | b] as text, with its bar.
function plainAug(M) {
    return "[" + M.map((row) => row.slice(0, M.bar).map(String).join(" ") + " | " + row.slice(M.bar).map(String).join(" ")).join("; ") + "]";
}
