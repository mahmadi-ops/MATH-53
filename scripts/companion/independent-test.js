// Independent tests of the companion's checks (the third review).
//
//   node scripts/companion/independent-test.js        (SEEDS=300 for more)
//
// The first priority of the checks is never to call a wrong answer right.
// These tests do not trust the engine's own arithmetic.  Everything here is
// computed again, independently: plain floating-point numbers, our own
// elimination, determinants by permutations (Leibniz), eigenvalues by the
// quadratic formula, steady states by iteration, our own parsers for what
// a student types, and the problem read back from the TeX of its prompt
// (what the student sees), not from the engine's data.
//
// Part 1, the practice problems: for every kind, many random problems, and
// for each one the stored answer and many altered answers (an entry off by
// one, a multiple, an extra or a missing entry, a wrong size, a vector
// dropped or repeated, the Yes/No flipped, contradictory answers, empty and
// unreadable answers).  An independent validator decides each one.  The
// engine must call right exactly the answers the validator calls right:
// never a wrong one, and every right one.  An answer it cannot read is a
// format problem, never a verdict.
//
// Part 2, the "Check my work" checks: random problems of random sizes, some
// of them sizes that do not fit, with answers built to be right and altered
// ones.  A problem whose sizes do not fit is a ProblemError (not counted),
// never a verdict and never a JavaScript error; otherwise the verdict must
// agree with the independent validator.
//
// build.py runs it before building.  Exit status 1 if a test fails.

import * as E from "./site/engine.js";

let failed = 0, passed = 0;
const failures = new Map();
function ok(cond, name, detail) {
    if (cond) { passed++; return; }
    failed++;
    const n = (failures.get(name) || 0) + 1;
    failures.set(name, n);
    if (n <= 3) console.log("FAIL:", name, detail === undefined ? "" : JSON.stringify(detail).slice(0, 600));
}
const SEEDS = Number(process.env.SEEDS || 120);

// --------------------------------------------------------- random numbers

function rng(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];

// ------------------------------- floating-point linear algebra (our own)

const TOL = 1e-8;
const isZ = (a) => Math.abs(a) <= TOL;
const close = (a, b) => Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));
const vclose = (u, v) => Array.isArray(u) && Array.isArray(v) && u.length === v.length && u.every((x, i) => close(x, v[i]));
const mclose = (A, B) => Array.isArray(A) && Array.isArray(B) && A.length === B.length && A.every((row, i) => vclose(row, B[i]));
const cols = (vs) => vs[0].map((_, i) => vs.map((v) => v[i]));
const aug = (A, b) => A.map((row, i) => [...row, b[i]]);
const mv = (A, x) => A.map((row) => row.reduce((s, a, j) => s + a * x[j], 0));
const mm = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
const tr = (A) => A[0].map((_, j) => A.map((row) => row[j]));
const dotF = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0);
const eye = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

// Gauss-Jordan with partial pivoting.
function rrefF(A0) {
    const A = A0.map((row) => row.slice());
    const m = A.length, n = A[0].length, piv = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
        let p = r;
        for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
        if (isZ(A[p][c])) { for (let i = r; i < m; i++) A[i][c] = 0; continue; }
        [A[r], A[p]] = [A[p], A[r]];
        const d = A[r][c];
        A[r] = A[r].map((x) => x / d);
        for (let i = 0; i < m; i++) if (i !== r && A[i][c] !== 0) { const f = A[i][c]; A[i] = A[i].map((x, j) => x - f * A[r][j]); }
        piv.push(c);
        r++;
    }
    return { R: A.map((row) => row.map((x) => (isZ(x) ? 0 : x))), piv };
}
const rank = (A) => (A.length && A[0].length ? rrefF(A).piv.length : 0);
const rankV = (vs) => (vs.length ? rank(cols(vs)) : 0);
const inSpan = (vs, b) => rankV(vs) === rankV([...vs, b]);

// The determinant as a sum over permutations (no elimination at all).
function detL(A) {
    const n = A.length, perm = [...Array(n).keys()];
    let total = 0;
    (function go(k, sign) {
        if (k === n) { let p = sign; for (let i = 0; i < n; i++) p *= A[i][perm[i]]; total += p; return; }
        for (let i = k; i < n; i++) {
            [perm[k], perm[i]] = [perm[i], perm[k]];
            go(k + 1, i === k ? sign : -sign);
            [perm[k], perm[i]] = [perm[i], perm[k]];
        }
    })(0, 1);
    return total;
}
function invF(A) {
    const n = A.length;
    const { R } = rrefF(A.map((row, i) => [...row, ...eye(n)[i]]));
    if (!mclose(R.map((row) => row.slice(0, n)), eye(n))) return null;
    return R.map((row) => row.slice(n));
}
// The unique solution of a square invertible system.
const solveSq = (A, b) => mv(invF(A), b);

// ------------------------------ reading what a student types (our own)

const U = "unreadable";
function num(t) {
    t = String(t).trim().replace(/−/g, "-");
    let m = t.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (m) return Number(m[2]) === 0 ? NaN : Number(m[1]) / Number(m[2]);
    if (/^[+-]?\d+$/.test(t) || /^[+-]?\d*\.\d+$/.test(t)) return Number(t);
    return NaN;
}
function vecP(text) {
    const s = String(text || "").trim().replace(/^[[(]|[\])]$/g, "");
    if (!s.trim()) return null;
    const xs = s.split(/[\s,;]+/).filter(Boolean).map(num);
    return xs.length && !xs.some(Number.isNaN) ? xs : null;
}
function vecsP(text) {
    const s = String(text || "").trim();
    if (!s) return [];
    const groups = s.match(/[[(][^[\]()]*[\])]/g);
    let parts;
    if (groups && groups.length) {
        if (/[^\s,;[\]()]/.test(s.replace(/[[(][^[\]()]*[\])]/g, " "))) return null;
        parts = groups;
    } else parts = s.split(/\n|;/).map((t) => t.trim()).filter(Boolean);
    const vs = parts.map(vecP);
    return vs.some((v) => !v) ? null : vs;
}
function matP(text) {
    const s = String(text || "").trim().replace(/^\[|\]$/g, "");
    if (!s.trim()) return null;
    const rows = s.split(/;|\n/).map((t) => t.trim()).filter(Boolean).map((t) => t.split(/[\s,]+/).filter(Boolean).map(num));
    if (!rows.length || rows.some((row) => !row.length || row.some(Number.isNaN) || row.length !== rows[0].length)) return null;
    return rows;
}
const has = (t) => String(t || "").trim() !== "";

// ------------------------------------ reading a problem from its prompt

// Every numeric matrix of the prompt, in order (a vector is a column; a
// formula with letters is skipped).
function texNumber(t) {
    t = t.trim();
    const f = t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);
    if (f) return (f[1] ? -1 : 1) * Number(f[2]) / Number(f[3]);
    return /^-?\d+$/.test(t) ? Number(t) : NaN;
}
function texMatrices(prompt) {
    const out = [];
    const re = /\\begin\{(bmatrix|array)\}(?:\{[^}]*\})?([\s\S]*?)\\end\{\1\}/g;
    let m;
    while ((m = re.exec(prompt))) {
        const rows = m[2].split("\\\\").map((row) => row.split("&").map(texNumber));
        if (rows.every((row) => row.every((x) => !Number.isNaN(x))) && rows.every((row) => row.length === rows[0].length)) out.push(rows);
    }
    return out;
}
const asVec = (M) => M.map((row) => row[0]);

// The formula of T in a prompt: its matrix, and whether it is linear.
function formula(prompt) {
    const blocks = [...prompt.matchAll(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g)].map((m) => m[1]).filter((b) => /[xyz]/.test(b));
    const vars = blocks[0].split("\\\\").map((t) => t.trim());
    const rows = blocks[1].split("\\\\").map((t) => t.replace(/\s+/g, ""));
    let linear = true;
    const A = rows.map((row) => {
        const coeffs = vars.map(() => 0);
        for (const term of row.match(/[+-]?[^+-]+/g) || []) {
            const t = term.replace(/^\+/, "");
            if (/\^/.test(t)) { linear = false; continue; }
            const mm = t.match(/^(-?)(\d*)([a-z]*)$/);
            if (!mm) throw new Error(`cannot read the term ${t}`);
            const [, sign, digits, letters] = mm;
            const c = (sign ? -1 : 1) * (digits ? Number(digits) : 1);
            if (letters === "") { if (c !== 0) linear = false; continue; }
            if (letters.length > 1) { linear = false; continue; }
            coeffs[vars.indexOf(letters)] += c;
        }
        return coeffs;
    });
    return { A, linear };
}

// The geometry of the transformations of Section 3: rotations,
// reflections, projections and shears, from the words of the prompt.
function geometry(prompt) {
    const rot = (t) => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
    const refl = (phi) => [[Math.cos(2 * phi), Math.sin(2 * phi)], [Math.sin(2 * phi), -Math.cos(2 * phi)]];
    const proj = (u) => [[u[0] * u[0], u[0] * u[1]], [u[1] * u[0], u[1] * u[1]]];
    const mats = texMatrices(prompt);
    const x = asVec(mats[mats.length - 1]);
    let A;
    if (/counterclockwise rotation through \\\(\\frac\{\\pi\}\{2\}/.test(prompt)) A = rot(Math.PI / 2);
    else if (/rotation through \\\(\\pi\\\)/.test(prompt)) A = rot(Math.PI);
    else if (/counterclockwise rotation through \\\(\\frac\{3\\pi\}\{2\}/.test(prompt)) A = rot(3 * Math.PI / 2);
    else if (/reflection in the \\\(x\\\)-axis/.test(prompt)) A = refl(0);
    else if (/reflection in the \\\(y\\\)-axis/.test(prompt)) A = refl(Math.PI / 2);
    else if (/reflection in the line \\\(y = x\\\)/.test(prompt)) A = refl(Math.PI / 4);
    else if (/reflection in the line \\\(y = -x\\\)/.test(prompt)) A = refl(-Math.PI / 4);
    else if (/projection into the \\\(x\\\)-axis/.test(prompt)) A = proj([1, 0]);
    else if (/projection into the \\\(y\\\)-axis/.test(prompt)) A = proj([0, 1]);
    else if (/vertical shear/.test(prompt)) A = cols([asVec(mats[0]), [0, 1]]);
    else if (/horizontal shear/.test(prompt)) A = cols([[1, 0], asVec(mats[0])]);
    else throw new Error("unknown transformation: " + prompt);
    return { A: A.map((row) => row.map((v) => (isZ(v) ? 0 : v))), x };
}

// det-rules: a model of the prompt, in exact fractions of our own (BigInt).
// Matrices A and B with the given determinants are built (unit triangular
// factors around a diagonal), the expression of the prompt is evaluated,
// and its determinant computed by permutations.
const bg = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const F = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = bg(n, d) || 1n; return [n / g, d / g]; };
const Fadd = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const Fmul = (a, b) => F(a[0] * b[0], a[1] * b[1]);
const Fdiv = (a, b) => F(a[0] * b[1], a[1] * b[0]);
const Fz = (a) => a[0] === 0n;
const Fmm = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => Fadd(s, Fmul(a, B[k][j])), F(0))));
const Feye = (n) => eye(n).map((row) => row.map((x) => F(x)));
function Finv(A) {
    const n = A.length, M = A.map((row, i) => [...row, ...Feye(n)[i]]);
    for (let c = 0; c < n; c++) {
        const p = M.findIndex((row, i) => i >= c && !Fz(row[c]));
        [M[c], M[p]] = [M[p], M[c]];
        const d = M[c][c];
        M[c] = M[c].map((x) => Fdiv(x, d));
        for (let i = 0; i < n; i++) if (i !== c && !Fz(M[i][c])) { const f = M[i][c]; M[i] = M[i].map((x, j) => Fadd(x, Fmul(F(-1), Fmul(f, M[c][j])))); }
    }
    return M.map((row) => row.slice(n));
}
function Fdet(A) {
    const n = A.length, perm = [...Array(n).keys()];
    let total = F(0);
    (function go(k, sign) {
        if (k === n) { let p = F(sign); for (let i = 0; i < n; i++) p = Fmul(p, A[i][perm[i]]); total = Fadd(total, p); return; }
        for (let i = k; i < n; i++) {
            [perm[k], perm[i]] = [perm[i], perm[k]];
            go(k + 1, i === k ? sign : -sign);
            [perm[k], perm[i]] = [perm[i], perm[k]];
        }
    })(0, 1);
    return total;
}
const texFrac = (t) => { t = t.trim(); const f = t.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/); return f ? F((f[1] ? -1n : 1n) * BigInt(f[2]), BigInt(f[3])) : F(BigInt(t)); };
function detRules(prompt, r) {
    const n = Number(prompt.match(/\\\((\d+) \\times \d+\\\)/)[1]);
    const dA = texFrac(prompt.match(/\\det A = ([^\\]+)\\\)/)[1]), dB = texFrac(prompt.match(/\\det B = ([^\\]+)\\\)/)[1]);
    const expr = prompt.match(/Find \\\(\\det\((.*)\)\\\)\.$/)[1];
    const build = (d) => {
        const L = eye(n).map((row, i) => row.map((x, j) => F(j < i ? ri(r, -2, 2) : x)));
        const Up = eye(n).map((row, i) => row.map((x, j) => F(j > i ? ri(r, -2, 2) : x)));
        const D = Feye(n); D[0][0] = d;
        return Fmm(Fmm(L, D), Up);
    };
    const M = { A: build(dA), B: build(dB) };
    const parts = expr.match(/^(-?\d*)(.*)$/);
    if (parts[2].replace(/([AB])(\^T|\^\{-1\}|\^2)?/g, "") !== "") throw new Error("cannot read " + expr);
    const c = parts[1] === "" ? F(1) : parts[1] === "-" ? F(-1) : F(BigInt(parts[1]));
    let X = Feye(n);
    for (const [, name, power] of parts[2].matchAll(/([AB])(\^T|\^\{-1\}|\^2)?/g)) {
        let Y = M[name];
        if (power === "^T") Y = Y[0].map((_, j) => Y.map((row) => row[j]));
        else if (power === "^{-1}") Y = Finv(Y);
        else if (power === "^2") Y = Fmm(Y, Y);
        X = Fmm(X, Y);
    }
    return Fdet(X.map((row) => row.map((x) => Fmul(x, c))));
}
// What a student typed, as an exact fraction (null if it is not one).
function fracTyped(t) {
    t = String(t).trim().replace(/−/g, "-");
    let m = t.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (m) return BigInt(m[2]) === 0n ? null : F(BigInt(m[1]), BigInt(m[2]));
    m = t.match(/^([+-]?)(\d*)\.(\d+)$/);
    if (m) return F((m[1] === "-" ? -1n : 1n) * BigInt((m[2] || "0") + m[3]), 10n ** BigInt(m[3].length));
    return /^[+-]?\d+$/.test(t) ? F(BigInt(t)) : null;
}

// ------------------------------------------------ the practice problems

// The problem as the student sees it, read from the prompt.
function shown(p) {
    const M = texMatrices(p.prompt), V = M.map(asVec);
    switch (p.kind) {
        case "rref": case "one-to-one-onto": case "inverse": case "bases": case "determinant": case "eigenvalues": case "diagonalize": return { A: M[0] };
        case "solve": return { A: M[0].map((row) => row.slice(0, -1)), b: M[0].map((row) => row[row.length - 1]) };
        case "span": return { vs: V.slice(0, -1), b: V[V.length - 1] };
        case "independence": return { vs: V };
        case "matrix-of-T": case "linear-or-not": return formula(p.prompt);
        case "image": return { A: M[0], x: V[1] };
        case "special": return geometry(p.prompt);
        case "in-range": case "least-squares": return { A: M[0], b: V[1] };
        case "product": return { A: M[0], B: M[1] };
        case "det-rules": return { prompt: p.prompt };
        case "coordinates": return { bs: V.slice(0, -1), x: V[V.length - 1] };
        case "change-of-basis": return { u: V.slice(0, 2), v: V.slice(2, 4) };
        case "steady-state": return { T: M[0] };
        case "projection": return { w: V[0], b: V[1] };
        case "gram-schmidt": return { v1: V[0], v2: V[1] };
        default: throw new Error("no reader for " + p.kind);
    }
}

const yn = (t) => t === "yes" || t === "no";
const sameShape = (A, m, n) => A.length === m && A.every((row) => row.length === n);

// Is this answer right?  Decided from the problem as shown, with our own
// arithmetic.  true, false, or U (we cannot read it either).
const VALID = {
    rref: (P, a) => { const M = matP(a.R); return M ? mclose(M, rrefF(P.A).R) : U; },
    solve(P, a) {
        if (!yn(a.cons)) return false;
        const consistent = rank(P.A) === rank(aug(P.A, P.b));
        if ((a.cons === "yes") !== consistent) return false;
        if (!consistent) return !has(a.p) && !has(a.dirs);
        if (!has(a.p)) return false;
        const p = vecP(a.p), dirs = has(a.dirs) ? vecsP(a.dirs) : [];
        if (!p || !dirs) return U;
        const n = P.A[0].length, k = n - rank(P.A);
        if (p.length !== n || !vclose(mv(P.A, p), P.b)) return false;
        if (dirs.length !== k || dirs.some((d) => d.length !== n || !mv(P.A, d).every(isZ))) return false;
        return k === 0 || rankV(dirs) === k;
    },
    span(P, a) {
        if (!yn(a.ins)) return false;
        const inside = inSpan(P.vs, P.b);
        if ((a.ins === "yes") !== inside) return false;
        if (!inside) return !has(a.w);
        if (!has(a.w)) return false;
        const w = vecP(a.w);
        if (!w) return U;
        return w.length === P.vs.length && vclose(mv(cols(P.vs), w), P.b);
    },
    independence(P, a) {
        if (!yn(a.ind)) return false;
        const k = P.vs.length, independent = rankV(P.vs) === k;
        if ((a.ind === "yes") !== independent) return false;
        if (independent) return !has(a.w);
        if (!has(a.w)) return false;
        const w = vecP(a.w);
        if (!w) return U;
        return w.length === k && !w.every(isZ) && mv(cols(P.vs), w).every(isZ);
    },
    "matrix-of-T": (P, a) => { const M = matP(a.A); return M ? mclose(M, P.A) : U; },
    image: (P, a) => { const y = vecP(a.y); return y ? vclose(y, mv(P.A, P.x)) : U; },
    "one-to-one-onto"(P, a) {
        if (!yn(a.one) || !yn(a.onto)) return false;
        const r = rank(P.A);
        return (a.one === "yes") === (r === P.A[0].length) && (a.onto === "yes") === (r === P.A.length);
    },
    "linear-or-not"(P, a) {
        if (!yn(a.lin) || (a.lin === "yes") !== P.linear) return false;
        if (!P.linear) return !has(a.A);
        if (!has(a.A)) return false;
        const M = matP(a.A);
        return M ? mclose(M, P.A) : U;
    },
    special(P, a) {
        const M = matP(a.A), y = vecP(a.y);
        if (!M || !y) return U;
        return mclose(M, P.A) && vclose(y, mv(P.A, P.x));
    },
    "in-range"(P, a) {
        if (!yn(a.inr)) return false;
        const inside = rank(P.A) === rank(aug(P.A, P.b));
        if ((a.inr === "yes") !== inside) return false;
        if (!inside) return !has(a.x);
        if (!has(a.x)) return false;
        const x = vecP(a.x);
        if (!x) return U;
        return x.length === P.A[0].length && vclose(mv(P.A, x), P.b);
    },
    product: (P, a) => { const C = matP(a.C); return C ? mclose(C, mm(P.A, P.B)) : U; },
    inverse(P, a) {
        if (!yn(a.inv)) return false;
        const n = P.A.length, invertible = !isZ(detL(P.A));
        if ((a.inv === "yes") !== invertible) return false;
        if (!invertible) return !has(a.B);
        if (!has(a.B)) return false;
        const B = matP(a.B);
        if (!B) return U;
        return sameShape(B, n, n) && mclose(mm(P.A, B), eye(n)) && mclose(mm(B, P.A), eye(n));
    },
    bases(P, a) {
        const k = num(a.rank);
        if (Number.isNaN(k)) return U;
        const [m, n] = [P.A.length, P.A[0].length], r = rank(P.A);
        if (!close(k, r)) return false;
        const col = vecsP(a.col), nul = vecsP(a.nul);
        if (!col || !nul) return U;
        const colOk = col.length === r && col.every((v) => v.length === m && inSpan(tr(P.A), v)) && rankV(col) === r;
        const nulOk = nul.length === n - r && nul.every((v) => v.length === n && mv(P.A, v).every(isZ)) && rankV(nul) === n - r;
        return colOk && nulOk;
    },
    determinant: (P, a) => { const d = num(a.d); return Number.isNaN(d) ? U : close(d, detL(P.A)); },
    "det-rules": (P, a) => { const d = fracTyped(a.d); return d ? d[0] === P.value[0] && d[1] === P.value[1] : U; },
    coordinates: (P, a) => { const c = vecP(a.c); return c ? vclose(c, solveSq(cols(P.bs), P.x)) : U; },
    "change-of-basis": (P, a) => { const M = matP(a.P); return M ? mclose(M, mm(invF(cols(P.v)), cols(P.u))) : U; },
    eigenvalues(P, a) {
        const l = vecP(a.l);
        if (!l) return U;
        const [[p, q], [s, t]] = P.A, T = p + t, D = p * t - q * s, root = Math.sqrt(T * T - 4 * D);
        const want = [(T - root) / 2, (T + root) / 2].sort((x, y) => x - y);
        return l.length === 2 && vclose(l.slice().sort((x, y) => x - y), want);
    },
    diagonalize(P, a) {
        const Pm = matP(a.P), D = matP(a.D);
        if (!Pm || !D) return U;
        if (!sameShape(Pm, 2, 2) || !sameShape(D, 2, 2) || !isZ(D[0][1]) || !isZ(D[1][0]) || isZ(detL(Pm))) return false;
        return mclose(mm(P.A, Pm), mm(Pm, D));
    },
    "steady-state"(P, a) {
        const S = vecP(a.S);
        if (!S) return U;
        return S.length === P.T.length && S.every((x) => x >= -TOL) && close(S.reduce((s, x) => s + x, 0), 1) && vclose(mv(P.T, S), S);
    },
    projection(P, a) {
        const p = vecP(a.p);
        if (!p) return U;
        const c = dotF(P.b, P.w) / dotF(P.w, P.w);
        return vclose(p, P.w.map((x) => c * x));
    },
    "gram-schmidt"(P, a) {
        const ws = vecsP(a.w);
        if (!ws) return U;
        if (ws.length !== 2 || ws.some((w) => w.length !== 3)) return false;
        const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const [w1, w2] = ws;
        return !w1.every(isZ) && cross(w1, P.v1).every(isZ) && !w2.every(isZ) && isZ(dotF(w1, w2)) && isZ(detL([P.v1, P.v2, w2]));
    },
    "least-squares"(P, a) {
        const x = vecP(a.x);
        if (!x) return U;
        return vclose(x, solveSq(mm(tr(P.A), P.A), mv(tr(P.A), P.b)));
    },
};

// What each kind of problem promises in its prompt, checked independently.
const PROMISES = {
    coordinates: (P) => !isZ(detL(cols(P.bs))),
    "change-of-basis": (P) => !isZ(detL(cols(P.u))) && !isZ(detL(cols(P.v))),
    "least-squares": (P) => !isZ(detL(aug(P.A, P.b))) && rank(P.A) === 2,
    "steady-state": (P) => P.T.every((row) => row.every((x) => x > 0)) && P.T[0].every((_, j) => close(P.T.reduce((s, row) => s + row[j], 0), 1)),
    "gram-schmidt": (P) => rankV([P.v1, P.v2]) === 2,
    eigenvalues: (P) => { const [[p, q], [s, t]] = P.A; return (p + t) ** 2 - 4 * (p * t - q * s) > TOL; },
    diagonalize: (P) => { const [[p, q], [s, t]] = P.A; return (p + t) ** 2 - 4 * (p * t - q * s) > TOL; },
};

// ------------------------------------------------- altered answers

// Exact fractions for altering an answer (strings in, strings out).
function frac(t) {
    const m = String(t).trim().match(/^(-?\d+)(?:\/(\d+))?$/);
    return m ? [BigInt(m[1]), BigInt(m[2] || "1")] : null;
}
const fstr = ([n, d]) => {
    const g = (a, b) => (b ? g(b, a % b) : a < 0n ? -a : a);
    const k = g(n, d) || 1n;
    n /= k; d /= k;
    return d === 1n ? String(n) : `${n}/${d}`;
};
const fadd = (t, k) => { const f = frac(t); return f ? fstr([f[0] + BigInt(k) * f[1], f[1]]) : t; };
const fmul = (t, k) => { const f = frac(t); return f ? fstr([f[0] * BigInt(k), f[1]]) : t; };
const fsum = (s, t) => { const a = frac(s), b = frac(t); return fstr([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]); };

const splitVec = (t) => String(t).trim().replace(/^[[(]|[\])]$/g, "").split(/[\s,]+/).filter(Boolean);
const joinVec = (xs) => xs.join(", ");
const splitVecs = (t) => (String(t).match(/\(([^()]*)\)/g) || []).map(splitVec);
const joinVecs = (vs) => vs.map((v) => `(${joinVec(v)})`).join("\n");
const splitMat = (t) => String(t).trim().replace(/^\[|\]$/g, "").split(";").map((row) => row.trim().split(/\s+/));
const joinMat = (rows) => `[${rows.map((row) => row.join(" ")).join("; ")}]`;

function alterVector(r, t) {
    const xs = splitVec(t);
    if (!xs.length) return ["1", "0", "1, 0"];
    const i = ri(r, 0, xs.length - 1), j = (i + 1) % xs.length;
    const out = [
        joinVec(xs.map((x, k) => (k === i ? fadd(x, 1) : x))),
        joinVec(xs.map((x, k) => (k === i ? fadd(x, -1) : x))),
        joinVec(xs.map((x) => fmul(x, 2))),
        joinVec(xs.map((x) => fmul(x, -1))),
        joinVec([...xs, "0"]),
        joinVec([...xs, "1"]),
        joinVec(xs.map(() => "0")),
        `(${joinVec(xs)})`,
        "",
        `${xs[0]}, x`,
        `(${joinVec(xs)}), (${joinVec(xs)})`,
    ];
    if (xs.length > 1) out.push(joinVec(xs.slice(0, -1)), joinVec(xs.map((x, k) => (k === i ? xs[j] : k === j ? xs[i] : x))));
    return out;
}
function alterVectors(r, t) {
    const vs = splitVecs(t);
    if (!vs.length) return ["(1, 0, 0)", "(0, 0, 0)"];
    const i = ri(r, 0, vs.length - 1);
    const n = vs[0].length;
    const out = [
        joinVecs(vs.map((v, k) => (k === i ? v.map((x, j) => (j === 0 ? fadd(x, 1) : x)) : v))),
        joinVecs(vs.map((v, k) => (k === i ? v.map((x) => fmul(x, 2)) : v))),
        joinVecs(vs.map((v, k) => (k === i ? v.map((x) => fmul(x, -1)) : v))),
        joinVecs([...vs, vs[i]]),
        joinVecs([...vs, Array(n).fill("0")]),
        joinVecs(vs.map((v, k) => (k === i ? [...v, "0"] : v))),
        joinVecs(vs.map((v, k) => (k === i ? v.slice(0, -1) : v))),
        joinVecs(vs.map((v) => v.map(() => "0"))),
        `${joinVecs(vs)}\n1 2`,
        "",
        "(1, x)",
    ];
    if (vs.length > 1) {
        out.push(joinVecs(vs.slice(0, -1)), joinVecs([...vs].reverse()));
        out.push(joinVecs(vs.map((v, k) => (k === 1 ? vs[0] : v))));                         // the first vector twice
        out.push(joinVecs(vs.map((v, k) => (k === 1 ? v.map((x, j) => fsum(x, vs[0][j])) : v)))); // v2 + v1 for v2
    }
    return out;
}
function alterMatrix(r, t) {
    const rows = splitMat(t);
    const m = rows.length, n = rows[0].length;
    const i = ri(r, 0, m - 1), j = ri(r, 0, n - 1);
    const out = [
        joinMat(rows.map((row, a) => row.map((x, b) => (a === i && b === j ? fadd(x, 1) : x)))),
        joinMat(rows.map((row) => row.map((x) => fmul(x, 2)))),
        joinMat(rows.map((row) => row.map((x) => fmul(x, -1)))),
        joinMat(rows.map((row) => [...row, "0"])),
        joinMat([...rows, Array(n).fill("0")]),
        joinMat(rows.map((row) => row.map(() => "0"))),
        joinMat(rows[0].map((_, b) => rows.map((row) => row[b]))),
        joinMat(rows.map((row, a) => row.map((x, b) => (a === b ? "1" : "0")))),
        "",
        `[${rows[0].join(" ")}; 1`,
        `[${rows[0].join(" ")}; 1]`,
    ];
    if (m > 1) out.push(joinMat([...rows.slice(1), rows[0]]), joinMat(rows.slice(0, -1)));
    if (n > 1) out.push(joinMat(rows.map((row) => row.slice(0, -1))), joinMat(rows.map((row) => [row[n - 1], ...row.slice(1, -1), row[0]])));
    return out;
}
function alterNumber(r, t) {
    return [fadd(t, 1), fadd(t, -1), fmul(t, -1), fmul(t, 2), "0", "", "x", "1/0", `${t} 1`];
}

// The stored answer and altered ones: each field altered alone, each
// Yes/No flipped or left empty, alone and with the other fields emptied.
function candidates(r, p) {
    const base = p.answer;
    const out = [base];
    for (const inp of p.inputs) {
        const v = base[inp.name];
        let alts;
        if (inp.type === "yesno") alts = [v === "yes" ? "no" : "yes", ""];
        else if (inp.type === "matrix") alts = v ? alterMatrix(r, v) : ["[1 0; 0 1]", "[0 0; 0 0]", "[1 x]"];
        else if (inp.type === "vectors") alts = alterVectors(r, v);
        else if (inp.type === "number") alts = alterNumber(r, v);
        else alts = alterVector(r, v);
        for (const alt of alts) out.push(Object.assign({}, base, { [inp.name]: alt }));
        if (inp.type === "yesno") {
            const flipped = v === "yes" ? "no" : "yes";
            const others = Object.fromEntries(p.inputs.filter((i) => i.type !== "yesno").map((i) => [i.name, ""]));
            out.push(Object.assign({}, base, others, { [inp.name]: flipped }));
            // Every other field altered as well, with the Yes/No flipped.
            for (const other of p.inputs.filter((i) => i.type !== "yesno" && base[i.name])) {
                const alts2 = other.type === "matrix" ? alterMatrix(r, base[other.name]) : other.type === "vectors" ? alterVectors(r, base[other.name]) : alterVector(r, base[other.name]);
                for (const alt of alts2.slice(0, 4)) out.push(Object.assign({}, base, { [inp.name]: flipped, [other.name]: alt }));
            }
        }
    }
    // Answers that are right but written differently.
    if (p.kind === "eigenvalues") out.push(Object.assign({}, base, { l: splitVec(base.l).reverse().join(", ") }));
    if (p.kind === "diagonalize") {
        const P = splitMat(base.P), D = splitMat(base.D);
        out.push({ P: joinMat(P.map((row) => [row[1], row[0]])), D: `[${D[1][1]} 0; 0 ${D[0][0]}]` });
        out.push({ P: joinMat(P.map((row) => [fmul(row[0], -2), fmul(row[1], 3)])), D: base.D });
    }
    if (p.kind === "gram-schmidt") { const [w1, w2] = splitVecs(base.w); out.push({ w: joinVecs([w1.map((x) => fmul(x, -3)), w2.map((x) => fmul(x, 5))]) }); }
    if (p.kind === "bases") { const nul = splitVecs(base.nul); if (nul.length > 1) out.push(Object.assign({}, base, { nul: joinVecs([nul[0].map((x, j) => fsum(x, nul[1][j])), ...nul.slice(1)]) })); }
    return out;
}

// The engine's verdict: true, false, or the kind of error that stopped it.
function verdict(p, ans) {
    try {
        const v = p.check(ans);
        if (!Array.isArray(v) || typeof v[0] !== "boolean" || typeof v[1] !== "string" || !v[1]) return "malformed";
        return v[0];
    } catch (error) {
        return error.name === "InputError" ? `error:${error.kind}` : `crash:${error.message}`;
    }
}

const kinds = Object.keys(E.PRACTICE_KINDS);
ok(kinds.length === 23, "there are 23 kinds of practice problem", kinds.length);
const counts = {};
for (const kind of kinds) {
    const tally = { problems: 0, answers: 0, right: 0, wrong: 0, notCounted: 0 };
    for (let s = 1; s <= SEEDS; s++) {
        const seed = s * 104729 + kind.length;
        const p = E.makeProblem(kind, seed);
        const r = rng(seed);
        let P;
        try { P = shown(p); } catch (error) { ok(false, `${kind}: the prompt can be read`, { seed, error: error.message }); continue; }
        if (kind === "det-rules") P.value = detRules(p.prompt, r);
        tally.problems++;
        if (PROMISES[kind]) ok(PROMISES[kind](P), `${kind}: the problem is what its prompt promises`, { seed, P });
        // The problem checked is the problem shown.
        if (p.data && p.data.A && P.A && kind !== "special") ok(mclose(p.data.A.map((row) => row.map((q) => q.toNumber())), P.A), `${kind}: the matrix checked is the matrix shown`, { seed });
        ok(VALID[kind](P, p.answer) === true, `${kind}: the stored answer is right, computed independently`, { seed, answer: p.answer });
        for (const ans of candidates(r, p)) {
            tally.answers++;
            const want = VALID[kind](P, ans);
            const got = verdict(p, ans);
            const required = p.inputs.filter((i) => !i.optional && i.type !== "yesno").some((i) => !has(ans[i.name]));
            const unanswered = p.inputs.filter((i) => i.type === "yesno").some((i) => !yn(ans[i.name]));
            if (got === true) tally.right++; else if (got === false) tally.wrong++; else tally.notCounted++;
            // The first priority: never "right" for an answer that is not.
            ok(got !== true || want === true, `${kind}: never right for a wrong answer`, { seed, ans, want, got });
            // And every right answer is called right.
            ok(want !== true || got === true, `${kind}: a right answer is called right`, { seed, ans, got });
            // Only a format problem stops a check, and only for an answer
            // that cannot be read or a field left empty (the page asks for
            // it before checking); never a JavaScript error.
            ok(got === true || got === false || (got === "error:format" && (want === U || required || unanswered)), `${kind}: a verdict, or a format problem for an unreadable answer`, { seed, ans, want, got });
        }
    }
    counts[kind] = tally;
}

// ------------------------------------------ the "Check my work" checks

// The fraction a float stands for (continued fractions; the numbers here are
// fractions with moderate denominators, computed in floating point).
function fracOf(x) {
    let h0 = 0, h1 = 1, k0 = 1, k1 = 0, y = x;
    for (let i = 0; i < 40; i++) {
        const a = Math.floor(y);
        [h0, h1] = [h1, a * h1 + h0];
        [k0, k1] = [k1, a * k1 + k0];
        if (Math.abs(h1 / k1 - x) <= 1e-10 * Math.max(1, Math.abs(x)) || y === a) break;
        y = 1 / (y - a);
    }
    if (k1 > 1e7 || Math.abs(h1 / k1 - x) > 1e-9 * Math.max(1, Math.abs(x))) throw new Error("not a fraction: " + x);
    return [h1, k1];
}
const T = (x) => { const [n, d] = fracOf(x); return d === 1 ? String(n) : `${n}/${d}`; };
// A vector of fractions cleared to integers (a multiple of it).
function integral(v) {
    const g = (a, b) => (b ? g(b, a % b) : a);
    const l = v.reduce((acc, x) => { const d = fracOf(x)[1]; return acc / g(acc, d) * d; }, 1);
    return v.map((x) => Math.round(x * l));
}
const vtext = (v) => `(${v.map(T).join(", ")})`;
const vstext = (vs) => vs.map(vtext).join("\n");
const mtext = (A) => `[${A.map((row) => row.map(T).join(" ")).join("; ")}]`;
const randM = (r, m, n, lo = -3, hi = 3) => Array.from({ length: m }, () => Array.from({ length: n }, () => ri(r, lo, hi)));
const randV = (r, n, lo = -3, hi = 3) => Array.from({ length: n }, () => ri(r, lo, hi));
// An integer matrix with determinant 1 (its inverse is an integer matrix).
function unimod(r, n) {
    let M = eye(n);
    for (let k = 0; k < 2 * n; k++) {
        const i = ri(r, 0, n - 1), j = (i + ri(r, 1, n - 1)) % n, c = pick(r, [-2, -1, 1, 2]);
        if (n > 1) M = M.map((row, a) => (a === i ? row.map((x, b) => x + c * M[j][b]) : row));
    }
    return M;
}

function run(f) {
    try {
        const res = f();
        if (!res || ![true, false, "info"].includes(res.ok) || typeof res.title !== "string" || !Array.isArray(res.lines)) return { got: "malformed", res };
        return { got: res.ok, res };
    } catch (error) {
        return { got: error.name === "InputError" ? `error:${error.kind}` : `crash:${error.message}` };
    }
}
// One test of a check: the problem's text, the answer's text, and what the
// independent validator says of them ("problem" for a problem whose sizes
// or kind do not fit, true, false, U, or "info" for no answer).
function expect(name, f, want, detail) {
    const { got, res } = run(f);
    if (want === "problem") ok(got === "error:problem", `${name}: a problem that cannot be checked is reported as one`, { detail, got, title: res && res.title });
    else if (want === "info") ok(got === "info", `${name}: no answer, no verdict`, { detail, got });
    else if (want === U) ok(got === "error:format" || got === false, `${name}: an unreadable answer is a format problem`, { detail, got });
    else {
        ok(got !== true || want === true, `${name}: never right for a wrong answer`, { detail, got, want, title: res && res.title });
        ok(want !== true || got === true, `${name}: a right answer is called right`, { detail, got, title: res && res.title, lines: res && res.lines });
        ok(got === true || got === false, `${name}: a verdict`, { detail, got });
    }
}

for (let s = 1; s <= SEEDS; s++) {
    const r = rng(9001 + s);
    const n = ri(r, 1, 4), k = ri(r, 1, Math.min(4, n + 1));

    // Linear independence: vectors of one size (sometimes not).
    {
        const vs = Array.from({ length: k }, () => randV(r, n));
        if (r() < 0.4 && k > 1) vs[k - 1] = mv(cols(vs.slice(0, -1)), randV(r, k - 1, -2, 2));
        const ragged = r() < 0.15 && n > 1;
        const text = ragged ? vstext([...vs, randV(r, n - 1)]) : vstext(vs);
        const independent = rankV(vs) === k;
        const rel = independent ? null : (() => { const { R, piv } = rrefF(cols(vs)); const f = [...Array(k).keys()].find((c) => !piv.includes(c)); const w = Array(k).fill(0); w[f] = 1; piv.forEach((c, i) => { w[c] = -R[i][f]; }); return w; })();
        const weights = [rel, randV(r, k), Array(k).fill(0), randV(r, k + 1), randV(r, Math.max(1, k - 1))].filter(Boolean);
        for (const claim of [true, false, null]) {
            for (const w of [null, ...weights]) {
                const wt = w ? vtext(w) : "";
                const want = ragged ? "problem" : claim === null && !w ? "info"
                    : (claim === null || claim === independent) && (!w || (w.length === k && !w.every(isZ) && mv(cols(vs), w).every(isZ))) && !(claim === true && w && !w.every(isZ));
                expect("independence", () => E.checkIndependence(text, claim, wt), want, { text, claim, wt });
            }
        }
    }

    // Span: b sometimes in the span; sizes sometimes do not fit.
    {
        const vs = Array.from({ length: k }, () => randV(r, n));
        const w0 = randV(r, k, -2, 2);
        const b = r() < 0.5 ? mv(cols(vs), w0) : randV(r, n);
        const bad = r() < 0.15;
        const btext = bad ? vtext([...b, 1]) : vtext(b);
        const inside = inSpan(vs, b);
        for (const claim of [true, false, null]) {
            for (const w of [null, w0, randV(r, k), randV(r, k + 1), Array(k).fill(0)]) {
                const wt = w ? vtext(w) : "";
                const want = bad ? "problem" : claim === null && !w ? "info"
                    : (claim === null || claim === inside) && (!w || (w.length === k && vclose(mv(cols(vs), w), b))) && !(claim === false && w);
                expect("span", () => E.checkSpan(vstext(vs), btext, claim, wt), want, { vs, btext, claim, wt });
            }
        }
    }

    // Coordinates: a basis of R^n (or of a subspace), x in its span or
    // not, and sizes that do not fit.
    {
        const B = unimod(r, n), bs = tr(B).slice(0, ri(r, 1, n));
        const c = randV(r, bs.length), x = mv(cols(bs), c);
        const variants = [
            [vstext(bs), vtext(x), true],
            [vstext(bs), vtext([...x, 1]), "problem"],
            [vstext([...bs, bs[0].map((v) => 2 * v)]), vtext(x), "problem"],
            [n > 1 ? vstext([bs[0], bs[0].slice(1)]) : vstext([[1], [1, 2]]), vtext(x), "problem"],
        ];
        if (bs.length < n) variants.push([vstext(bs), vtext(x.map((v, i) => v + (i === 0 ? 1 : 0))), inSpan(bs, x.map((v, i) => v + (i === 0 ? 1 : 0))) ? true : "problem"]);
        for (const [btext, xtext, okProblem] of variants) {
            for (const cc of [c, c.map((v, i) => v + (i === 0 ? 1 : 0)), [...c, 0], c.slice(0, -1), null]) {
                const ct = cc && cc.length ? vtext(cc) : "";
                let want = okProblem;
                if (okProblem === true) {
                    const xs = vecP(xtext), basis = vecsP(btext);
                    const right = solveSq(mm(tr(cols(basis)), cols(basis)), mv(tr(cols(basis)), xs));
                    want = !ct ? "info" : cc.length === basis.length && vclose(cc, right);
                }
                expect("coordinates", () => E.checkCoordinates(btext, xtext, ct), want, { btext, xtext, ct });
            }
        }
    }

    // Gram-Schmidt: v's built from known orthogonal w's (v_j is w_j plus a
    // combination of the w's before it, so Gram-Schmidt gives back the w's).
    {
        const m = Math.max(2, n), kk = ri(r, 1, Math.min(3, m));
        const ws = [];
        for (const v of tr(unimod(r, m)).slice(0, kk)) {
            let w = v.slice();
            for (const u of ws) { const c = dotF(v, u) / dotF(u, u); w = w.map((x, i) => x - c * u[i]); }
            ws.push(w);
        }
        for (let j = 0; j < ws.length; j++) ws[j] = integral(ws[j]);
        const vs = ws.map((w, j) => ws.slice(0, j).reduce((acc, u) => { const c = ri(r, -2, 2); return acc.map((x, i) => x + c * u[i]); }, w.slice()));
        // Right, decided independently: as many vectors, of the same size,
        // nonzero, orthogonal, each w_j in Span{v_1..v_j}.
        const right = (V, W) => W.length === V.length && W.every((w) => w.length === V[0].length && !w.every(isZ))
            && W.every((w, i) => W.every((u, j) => i === j || isZ(dotF(w, u)))) && W.every((w, j) => rankV([...V.slice(0, j + 1), w]) === j + 1);
        const answers = [ws, ws.map((w) => w.map((x) => x * pick(r, [1, 2, -1, 3]))), ws.map((w) => [...w, 0]), ws.slice(0, -1), [...ws].reverse(), vs, ws.map((w, j) => (j === kk - 1 ? w.map(() => 0) : w)), null];
        ok(right(vs, ws), "Gram-Schmidt: the built answer is right", { vs, ws });
        const problems = [vs, [...vs, vs[0]], [...vs.slice(0, -1), [...vs[vs.length - 1], 1]]];
        for (const V of problems) {
            const sizes = V.every((v) => v.length === V[0].length);
            for (const W of answers) {
                const want = !sizes || rankV(V) < V.length ? "problem" : W === null || !W.length ? "info" : right(V, W);
                expect("gram-schmidt", () => E.checkGramSchmidt(vstext(V), W ? vstext(W) : ""), want, { V, W });
            }
        }
    }

    // Projection onto W = Span(ws): b = p + n with p in W and n orthogonal to W.
    {
        const m = Math.max(2, n);
        const ws = Array.from({ length: ri(r, 1, m - 1) }, () => randV(r, m));
        const p = mv(cols(ws), randV(r, ws.length, -2, 2));
        // n: a vector orthogonal to every w (a solution of W^T n = 0), or 0.
        const { R, piv } = rrefF(ws);
        const free = [...Array(m).keys()].find((c) => !piv.includes(c));
        let nn = Array(m).fill(0);
        if (free !== undefined) { nn[free] = 1; piv.forEach((c, i) => { nn[c] = -R[i][free]; }); }
        const scaleN = pick(r, [1, 2, 3]);
        nn = nn.map((x) => x * scaleN);
        const b = p.map((x, i) => x + nn[i]);
        const answers = [[p, true], [b, vclose(b, p)], [p.map((x, i) => x + (i === 0 ? 1 : 0)), false], [[...p, 0], false], [p.slice(0, -1), false], [null, "info"]];
        for (const [ans, want] of answers) expect("projection", () => E.checkProjection(vstext(ws), vtext(b), ans ? vtext(ans) : ""), want, { ws, b, ans });
        expect("projection", () => E.checkProjection(vstext(ws), vtext([...b, 1]), vtext(p)), "problem", { ws, b });
        expect("projection", () => E.checkProjection(vstext([...ws, [...ws[0], 1]]), vtext(b), vtext(p)), "problem", { ws, b });
    }

    // Steady states: T = a S 1^T + (1 - a) I is stochastic and fixes S.
    {
        const m = ri(r, 2, 3);
        const raw = randV(r, m, 1, 5), tot = raw.reduce((s, x) => s + x, 0), S = raw.map((x) => x / tot);
        const a = pick(r, [1, 1 / 2, 1 / 4, 3 / 4]);
        const Tm = Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => a * S[i] + (i === j ? 1 - a : 0)));
        const answers = [[S, true], [S.map((x) => 2 * x), false], [S.map(() => 0), false], [S.map((x, i) => (i === 0 ? x + 1 : x - (i === 1 ? 1 : 0))), false], [[...S, 0], false], [S.slice(0, -1), false], [null, "info"]];
        for (const [ans, want0] of answers) {
            // With a = 1 every probability vector... no: T = S 1^T fixes only multiples of S.  With a < 1 the same.
            const want = want0 === true || want0 === "info" ? want0 : ans.length === m && ans.every((x) => x >= -TOL) && close(ans.reduce((s, x) => s + x, 0), 1) && vclose(mv(Tm, ans), ans);
            expect("steady state", () => E.checkSteadyState(mtext(Tm), ans ? vtext(ans) : ""), want, { Tm, ans });
        }
        // The identity: every probability vector is fixed; (2, -1) and (0, 0) are not probability vectors.
        expect("steady state", () => E.checkSteadyState(mtext(eye(m)), vtext(S)), true, { m });
        expect("steady state", () => E.checkSteadyState(mtext(eye(2)), "(2, -1)"), false, "identity (2, -1)");
        expect("steady state", () => E.checkSteadyState(mtext(eye(2)), "(0, 0)"), false, "identity (0, 0)");
        // Not stochastic, or not square: a problem, whatever the vector.
        const notStochastic = Tm.map((row, i) => row.map((x, j) => (i === 0 && j === 0 ? x + 1 : x)));
        expect("steady state", () => E.checkSteadyState(mtext(notStochastic), vtext(S)), "problem", { notStochastic });
        expect("steady state", () => E.checkSteadyState(mtext(Tm.map((row) => [...row, 0])), vtext(S)), "problem", "not square");
        expect("steady state", () => E.checkSteadyState("[2 0; -1 1]", "(0, 1)"), "problem", "negative entry");
    }

    // Least squares: b = A x* + e with e orthogonal to the columns of A.
    {
        const m = ri(r, 2, 4), nn = ri(r, 1, m - 1);
        let A = randM(r, m, nn);
        if (rank(A) < nn) A = A.map((row, i) => row.map((x, j) => x + (i === j ? 4 : 0)));
        const xs = randV(r, nn, -2, 2);
        const { R, piv } = rrefF(tr(A));
        const free = [...Array(m).keys()].find((c) => !piv.includes(c));
        const e = Array(m).fill(0);
        if (free !== undefined) { e[free] = 1; piv.forEach((c, i) => { e[c] = -R[i][free]; }); }
        const b = mv(A, xs).map((x, i) => x + e[i]);
        const dependent = rank(A) < nn;
        for (const [ans, want] of [[xs, true], [xs.map((x, i) => x + (i === 0 ? 1 : 0)), dependent ? "skip" : false], [[...xs, 0], false], [nn > 1 ? xs.slice(0, -1) : [], false], [null, "info"]]) {
            if (want === "skip" || (ans && !ans.length)) continue;
            const real = want === true || want === "info" ? want : ans.length === nn && mv(tr(A), mv(A, ans).map((x, i) => b[i] - x)).every(isZ);
            expect("least squares", () => E.checkLeastSquares(mtext(A), vtext(b), ans ? vtext(ans) : ""), real, { A, b, ans });
        }
        expect("least squares", () => E.checkLeastSquares(mtext(A), vtext([...b, 9]), ""), "problem", { A, b });
        expect("least squares", () => E.checkLeastSquares(mtext(A), vtext(b.slice(0, -1)), vtext(xs)), "problem", { A, b });
    }

    // Diagonalization: A = P D P^-1 with P of determinant 1.
    {
        const m = ri(r, 1, 3);
        const P = unimod(r, m), Pi = invF(P), d = randV(r, m, -3, 3);
        const D = eye(m).map((row, i) => row.map((x) => x * d[i]));
        const A = mm(mm(P, D), Pi);
        const answers = [[P, D, true], [P.map((row) => row.map((x) => 2 * x)), D, true], [P, D.map((row) => row.map((x) => x + 1)), false], [P.map((row) => [...row, 0]), D, false], [P, eye(m), mclose(A, eye(m))], [eye(m), D, mclose(A, D)]];
        for (const [Pa, Da, want0] of answers) {
            const want = Pa.length === m && Pa[0].length === m && !isZ(detL(Pa)) && mclose(mm(A, Pa), mm(Pa, Da)) && Da.every((row, i) => row.every((x, j) => i === j || isZ(x)));
            if (want0 === true) ok(want, "diagonalization: the built answer is right", { A, Pa, Da });
            expect("diagonalization", () => E.checkDiagonalization(mtext(A), mtext(Pa), mtext(Da)), want, { A, Pa, Da });
        }
        expect("diagonalization", () => E.checkDiagonalization(mtext(A), "", mtext(D)), "info", "no P");
        expect("diagonalization", () => E.checkDiagonalization(mtext(A.map((row) => [...row, 7])), mtext(P), mtext(D)), "problem", "rectangular A");
        // Eigenvectors: each column of P with its eigenvalue.
        for (let j = 0; j < m; j++) {
            const v = P.map((row) => row[j]);
            expect("eigenvector", () => E.checkEigen(mtext(A), vtext(v), T(d[j])), true, { A, v });
            expect("eigenvector", () => E.checkEigen(mtext(A), vtext(v), T(d[j] + 1)), false, { A, v });
            expect("eigenvector", () => E.checkEigen(mtext(A), vtext([...v, 0]), T(d[j])), false, { A, v });
        }
        expect("eigenvector", () => E.checkEigen(mtext(A), vtext(Array(m).fill(0)), "0"), false, "zero vector");
        expect("eigenvector", () => E.checkEigen(mtext(A.map((row) => [...row, 1])), vtext(P.map((row) => row[0])), T(d[0])), "problem", "rectangular A");
    }

    // Inverses, products, determinants, matrix-vector products.
    {
        const m = ri(r, 1, 3);
        const A = unimod(r, m), Ai = invF(A);
        expect("inverse", () => E.checkInverse(mtext(A), mtext(Ai)), true, { A });
        expect("inverse", () => E.checkInverse(mtext(A), ""), false, "invertible, left empty");
        expect("inverse", () => E.checkInverse(mtext(A), mtext(Ai.map((row) => [...row, 0]))), false, "wrong size");
        expect("inverse", () => E.checkInverse(mtext(A), mtext(Ai.map((row, i) => row.map((x, j) => (i === 0 && j === 0 ? x + 1 : x))))), false, "one entry off");
        const S = A.map((row, i) => (i === m - 1 && m > 1 ? A[0].map((x) => 2 * x) : row));
        if (m > 1) {
            expect("inverse", () => E.checkInverse(mtext(S), ""), true, "singular, left empty");
            expect("inverse", () => E.checkInverse(mtext(S), mtext(Ai)), false, "singular, an inverse given");
        }
        expect("inverse", () => E.checkInverse(mtext(A.map((row) => [...row, 1])), ""), "problem", "rectangular");
        const B = randM(r, m, ri(r, 1, 3)), C = mm(A, B);
        expect("product", () => E.checkMatMul(mtext(A), mtext(B), mtext(C)), true, { A, B });
        expect("product", () => E.checkMatMul(mtext(A), mtext(B), mtext(C.map((row) => [...row, 0]))), false, "wrong size");
        expect("product", () => E.checkMatMul(mtext(A), mtext(B), mtext(C.map((row, i) => row.map((x, j) => (i + j === 0 ? x + 1 : x))))), false, "entry off");
        expect("product", () => E.checkMatMul(mtext(A), mtext([...B, B[0]]), mtext(C)), "problem", "inner sizes");
        expect("product", () => E.checkMatMul(mtext(A), mtext(B), ""), "info", "no answer");
        const M2 = randM(r, m, m);
        expect("determinant", () => E.checkDeterminant(mtext(M2), T(detL(M2))), true, { M2 });
        expect("determinant", () => E.checkDeterminant(mtext(M2), T(detL(M2) + 1)), false, { M2 });
        expect("determinant", () => E.checkDeterminant(mtext(M2.map((row) => [...row, 1])), "0"), "problem", "rectangular");
        const x = randV(r, B[0].length);
        expect("matrix-vector product", () => E.checkProduct(mtext(B), vtext(x), vtext(mv(B, x))), true, { B, x });
        expect("matrix-vector product", () => E.checkProduct(mtext(B), vtext(x), vtext([...mv(B, x), 0])), false, { B, x });
        expect("matrix-vector product", () => E.checkProduct(mtext(B), vtext([...x, 1]), vtext(mv(B, x))), "problem", { B, x });
    }

    // Solutions of a system, and bases of Col A and Nul A.
    {
        const m = ri(r, 1, 3), nn = ri(r, 1, 4);
        const A = randM(r, m, nn, -2, 2);
        const x0 = randV(r, nn, -2, 2), b = mv(A, x0);
        const { R, piv } = rrefF(A);
        const free = [...Array(nn).keys()].filter((c) => !piv.includes(c));
        const dirs = free.map((f) => { const v = Array(nn).fill(0); v[f] = 1; piv.forEach((c, i) => { v[c] = -R[i][f]; }); return v; });
        const augT = `[${A.map((row, i) => `${row.map(T).join(" ")} | ${T(b[i])}`).join("; ")}]`;
        expect("solution", () => E.checkSolution(augT, vtext(x0), dirs.length ? vstext(dirs) : ""), true, { A, b });
        expect("solution", () => E.checkSolution(augT, vtext([...x0, 0]), ""), false, "solution too long");
        expect("solution", () => E.checkSolution(augT, "", ""), false, "consistent, left empty");
        if (dirs.length) expect("solution", () => E.checkSolution(augT, vtext(x0), vstext(dirs.map((d) => [...d, 0]))), false, "directions too long");
        else expect("solution", () => E.checkSolution(augT, vtext(x0), vtext(x0.map((v, i) => (i === 0 ? 1 : 0)))), false, "a direction for a unique solution");
        const colB = piv.map((c) => A.map((row) => row[c])), rk = piv.length;
        if (rk) {
            expect("Col A basis", () => E.checkBasis(mtext(A), "col", vstext(colB)), true, { A });
            expect("Col A basis", () => E.checkBasis(mtext(A), "col", vstext(colB.map((v) => [...v, 0]))), false, { A });
            expect("Col A basis", () => E.checkBasis(mtext(A), "col", vstext([...colB, colB[0]])), false, { A });
        }
        if (dirs.length) {
            expect("Nul A basis", () => E.checkBasis(mtext(A), "nul", vstext(dirs)), true, { A });
            expect("Nul A basis", () => E.checkBasis(mtext(A), "nul", vstext(dirs.map((v) => v.slice(0, -1)).filter((v) => v.length))), false, { A });
        } else expect("Nul A basis", () => E.checkBasis(mtext(A), "nul", ""), true, { A });
    }
}

// ------------------------------- the foundations, at random sizes

{
    const r = rng(77);
    const q = (A) => A.map((row) => row.map((x) => E.Q.of(x)));
    const qv = (v) => v.map((x) => E.Q.of(x));
    const kindOf = (f) => { try { f(); return "none"; } catch (error) { return error.name === "InputError" ? error.kind : `crash:${error.message}`; } };
    for (let s = 0; s < SEEDS * 4; s++) {
        const m = ri(r, 1, 4), n = ri(r, 1, 4), p = ri(r, 1, 4), k = ri(r, 1, 5);
        const A = randM(r, m, n), B = randM(r, p, ri(r, 1, 3)), x = randV(r, k), y = randV(r, ri(r, 1, 5));
        const fits = (a, b) => (a === b ? "none" : "problem");
        ok(kindOf(() => E.mulVec(q(A), qv(x))) === fits(n, k), "mulVec: rejects exactly the sizes that do not fit", { m, n, k });
        if (n === k) ok(vclose(E.mulVec(q(A), qv(x)).map((z) => z.toNumber()), mv(A, x)), "mulVec: agrees with an independent product");
        ok(kindOf(() => E.mulMat(q(A), q(B))) === fits(n, p), "mulMat: rejects exactly the sizes that do not fit", { m, n, p });
        if (n === p) ok(mclose(E.mulMat(q(A), q(B)).map((row) => row.map((z) => z.toNumber())), mm(A, B)), "mulMat: agrees with an independent product");
        ok(kindOf(() => E.dot(qv(x), qv(y))) === fits(x.length, y.length), "dot: rejects vectors of different sizes");
        ok(kindOf(() => E.sub(qv(x), qv(y))) === fits(x.length, y.length) && kindOf(() => E.add(qv(x), qv(y))) === fits(x.length, y.length), "add and sub: reject vectors of different sizes");
        ok(kindOf(() => E.solve(q(A), qv(x))) === fits(m, k), "solve: rejects a right-hand side of the wrong size", { m, k });
        if (m === k) ok(E.solve(q(A), qv(x)).consistent === (rank(A) === rank(aug(A, x))), "solve: consistency agrees with ranks");
        ok(kindOf(() => E.det(q(A))) === fits(m, n), "det: only square matrices");
        if (m === n) ok(close(E.det(q(A)).toNumber(), detL(A)), "det: agrees with the permutation formula", { A });
        ok(kindOf(() => E.columns([qv(x), qv(y)])) === fits(x.length, y.length), "columns: vectors of one size only");
        const ragged = q(A.map((row, i) => (i === m - 1 && m > 1 ? row.slice(0, -1) : row)));
        if (m > 1 && n > 1) {
            for (const [name, f] of [["mulVec", () => E.mulVec(ragged, qv(Array(n).fill(1)))], ["mulMat", () => E.mulMat(ragged, q(eye(n)))], ["rref", () => E.rref(ragged)], ["solve", () => E.solve(ragged, null)], ["transpose", () => E.transpose(ragged)], ["det", () => E.det(ragged)], ["equal", () => E.equal(ragged, ragged)]]) {
                ok(kindOf(f) === "problem", `${name}: a ragged matrix is rejected`);
            }
        }
        ok(rank(A) === E.rref(q(A)).rank, "rref: rank agrees with an independent elimination", { A });
    }
    ok(kindOf(() => E.mulVec([[E.Q.of(1), 2]], [E.Q.of(1), E.Q.of(1)])) === "problem", "an entry that is not a number is rejected");
    ok(kindOf(() => E.columns([])) === "problem" && kindOf(() => E.mulVec(q([[1]]), [])) === "problem", "no vectors, or an empty vector, is rejected");
}

for (const [name, n] of failures) if (n > 3) console.log(`  (${name}: ${n} failures in all)`);
if (process.env.VERBOSE) for (const [kind, t] of Object.entries(counts)) console.log(kind.padEnd(16), JSON.stringify(t));
const total = Object.values(counts).reduce((s, t) => s + t.answers, 0);
console.log(`independent: ${passed} passed, ${failed} failed (${SEEDS} seeds; ${total} practice answers judged)`);
process.exit(failed ? 1 : 0);
