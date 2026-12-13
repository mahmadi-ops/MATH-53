// Pictures of an accepted construction (scripts/COMPANION.md, "Geometric
// feedback").  After a counterexample is accepted, the student may ask for
// a picture built from the numbers they typed: the two planes and their
// common line, the square and its image, the orbit of a Markov chain, the
// slanted projection beside the perpendicular one.
//
// The picture explains the check; it does not decide it.  The conditions
// are checked exactly by construct.js, and a picture is offered only for a
// construction that was accepted.  Everything here is computed again from
// the typed values, exactly, with fractions; the numbers in the words are
// exact, and only the positions in the drawing are rounded.
//
//   hasFigure(id)             whether a task has a picture
//   figureOf(id, values)      the picture as data (no page needed; tested by
//                             engine-test.js), or null if none can be made
//   renderFigure(app, ...)    the same in the page: drawings with typeset
//                             names (the canvas of the activities,
//                             explore.js), a slider to turn a picture of
//                             R³, and the description in words
//
// A picture is a list of panels, each one a space of its own (the domain
// and the codomain are never drawn in the same axes), and a list of
// [term, text] lines, the text equivalent of the drawing.

import { Q, parseMatrix, parseVector, parseVectors, rref, solve, mulVec } from "./engine.js";
import { svgEl, makeCanvas, nameCache } from "./explore.js";
import { untex } from "./core.js";

// ------------------------------------------------------------ exact helpers

const ZERO = Q.of(0), ONE = Q.of(1);
const num = (q) => Number(q.n) / Number(q.d);
const nums = (v) => v.map(num);
const tv = (v) => `(${v.map((x) => x.tex()).join(", ")})`;
const dot = (u, v) => u.reduce((s, x, i) => s.add(x.mul(v[i])), ZERO);
const sub = (u, v) => u.map((x, i) => x.sub(v[i]));
const times = (k, v) => v.map((x) => x.mul(k));
const cross = (u, v) => [u[1].mul(v[2]).sub(u[2].mul(v[1])), u[2].mul(v[0]).sub(u[0].mul(v[2])), u[0].mul(v[1]).sub(u[1].mul(v[0]))];
const isZero = (v) => v.every((x) => x.isZero());
const col = (A, j) => A.map((r) => r[j]);
const big = (a) => (a < 0n ? -a : a);
const gcd = (a, b) => { a = big(a); b = big(b); while (b) [a, b] = [b, a % b]; return a; };

// The same direction with whole entries and no common factor, its first
// nonzero entry positive.
export function primitive(v) {
    const l = v.reduce((m, x) => (m * x.d) / gcd(m, x.d), 1n);
    let ints = v.map((x) => (x.n * l) / x.d);
    const g = ints.reduce((m, x) => gcd(m, x), 0n) || 1n;
    ints = ints.map((x) => x / g);
    const first = ints.find((x) => x !== 0n);
    if (first !== undefined && first < 0n) ints = ints.map((x) => -x);
    return ints.map((x) => new Q(x, 1n));
}
// k with b = k d.
const ratio = (b, d) => { const i = d.findIndex((x) => !x.isZero()); return b[i].div(d[i]); };
// n1 x1 + n2 x2 + n3 x3 = 0.
function equation(n) {
    let out = "";
    n.forEach((q, i) => {
        if (q.isZero()) return;
        const neg = q.n < 0n, abs = neg ? q.neg() : q;
        out += (out ? (neg ? " - " : " + ") : neg ? "-" : "") + (abs.eq(ONE) ? "" : abs.tex()) + `x_${i + 1}`;
    });
    return `${out || "0"} = 0`;
}
// The whole number whose square is n, if there is one; otherwise null.
// With BigInt throughout: a float cannot tell 10000000000000001 from
// 10000000000000000, whose root is 100000000.
export function wholeRoot(n) {
    n = BigInt(n);
    if (n < 0n) return null;
    if (n < 2n) return n;
    // Newton's method on whole numbers, from above: it ends at floor(sqrt(n)).
    let x = n, y = (n >> 1n) + 1n;
    while (y < x) { x = y; y = (y + n / y) >> 1n; }
    return x * x === n ? x : null;
}
// The length of a vector from the square of its length (a fraction, exact),
// in TeX.  The radical is removed only where that is exact: for a perfect
// square, and separately for the numerator and the denominator of a
// fraction in lowest terms.  Anything else stays under the radical.
export function exactRoot(square) {
    const top = wholeRoot(square.n), bottom = wholeRoot(square.d);
    if (top !== null && bottom !== null) return new Q(top, bottom).tex();
    if (square.d === 1n) return `\\sqrt{${square.n}}`;
    if (bottom !== null) return `\\frac{\\sqrt{${square.n}}}{${bottom}}`;
    if (top !== null) return `\\frac{${top}}{\\sqrt{${square.d}}}`;
    return `\\sqrt{${square.tex()}}`;
}
const span = (...vs) => `\\operatorname{Span}\\{${vs.map(tv).join(", ")}\\}`;

// ------------------------------------------------------------- the pictures
//
// Items of a panel carry a style, by what they stand for: "fa" and "fb" the
// two objects compared (olive, mustard), "fc" what the picture is about
// (wine: the common line, the residual), "fd" a vector of the student
// (ink), "fe" what is there for comparison (grey).  A `name` is TeX; a
// `text` is plain words.

const FIGURES = {
    // Two different planes through the origin of R³ meet in a line, and the
    // student's vector is on it.
    "cx2-common-span"(v) {
        const U = parseVectors(v.p1), V = parseVectors(v.p2), b = parseVector(v.b);
        const n1 = primitive(cross(U[0], U[1])), n2 = primitive(cross(V[0], V[1]));
        const d = primitive(cross(n1, n2));
        const k = ratio(b, d);
        return {
            caption: "Each pair spans a plane through the origin of \\(\\R^3\\). Two different planes through the origin meet in a line, and your \\(\\vec{b}\\) is on it.",
            panels: [{
                kind: "space", heading: "Vectors in \\(\\R^3\\)",
                planes: [{ u: nums(U[0]), v: nums(U[1]), cls: "fa", name: "\\operatorname{Span}\\{\\vec{u}_1, \\vec{u}_2\\}" }, { u: nums(V[0]), v: nums(V[1]), cls: "fb", name: "\\operatorname{Span}\\{\\vec{v}_1, \\vec{v}_2\\}" }],
                lines: [{ dir: nums(d), cls: "fc", text: "the line where the planes meet" }],
                vectors: [{ to: nums(U[0]), cls: "fa", name: "\\vec{u}_1" }, { to: nums(U[1]), cls: "fa", name: "\\vec{u}_2" }, { to: nums(V[0]), cls: "fb", name: "\\vec{v}_1" }, { to: nums(V[1]), cls: "fb", name: "\\vec{v}_2" },
                    { to: nums(b), cls: "fd", name: "\\vec{b}" }],
            }],
            words: [
                ["The first plane", `\\(\\operatorname{Span}\\{\\vec{u}_1, \\vec{u}_2\\}\\) is the plane \\(${equation(n1)}\\).`],
                ["The second plane", `\\(\\operatorname{Span}\\{\\vec{v}_1, \\vec{v}_2\\}\\) is the plane \\(${equation(n2)}\\), a different one.`],
                ["Where they meet", `The line \\(${span(d)}\\).`],
                ["Your vector", `\\(\\vec{b} = ${tv(b)}${k.eq(ONE) ? "" : ` = ${k.tex()}\\,${tv(d)}`}\\) is on that line: it is in both spans, although the two pairs have no vector in common.`],
            ],
        };
    },

    // Onto, and two independent inputs with the same output: their
    // difference is in the null space.
    "cx3-onto-dependent"(v) {
        const A = parseMatrix(v.a).map((r) => r.slice()), u = parseVector(v.u), w = parseVector(v.v);
        const n = primitive(solve(A, null).basis[0]);
        const diff = sub(u, w), k = ratio(diff, n), out = mulVec(A, u);
        return {
            caption: "The inputs live in \\(\\R^3\\) and the outputs in \\(\\R^2\\). \\(T\\) sends a whole line of inputs to \\(\\vec{0}\\), and your two inputs differ by a vector of that line.",
            panels: [
                {
                    kind: "space", heading: "Inputs: \\(\\R^3\\) (the domain)",
                    lines: [{ dir: nums(n), cls: "fc", name: "\\operatorname{Nul} A" }],
                    segments: [{ from: nums(w), to: nums(u), cls: "fc", text: "from \\(\\vec{v}\\) to \\(\\vec{u}\\), parallel to \\(\\operatorname{Nul} A\\)" }],
                    vectors: [{ to: nums(u), cls: "fa", name: "\\vec{u}" }, { to: nums(w), cls: "fb", name: "\\vec{v}" }, { to: nums(diff), cls: "fc", name: "\\vec{u} - \\vec{v}" }],
                },
                { kind: "plane", heading: "Outputs: \\(\\R^2\\) (the codomain)", vectors: [{ to: nums(out), cls: "fd", name: "T(\\vec{u}) = T(\\vec{v})" }] },
            ],
            words: [
                ["The null space", `\\(\\operatorname{Nul} A = ${span(n)}\\): the inputs that \\(T\\) sends to \\(\\vec{0}\\), a line in the domain.`],
                ["The difference", `\\(\\vec{u} - \\vec{v} = ${tv(diff)}${k.eq(ONE) ? "" : ` = ${k.tex()}\\,${tv(n)}`}\\) is on that line, so \\(T(\\vec{u}) - T(\\vec{v}) = T(\\vec{u} - \\vec{v}) = \\vec{0}\\).`],
                ["The common output", `\\(T(\\vec{u}) = T(\\vec{v}) = ${tv(out)}\\), in the codomain; it is not \\(\\vec{0}\\).`],
                ["Onto", "\\(A\\) has a pivot in each of its two rows, so every vector of \\(\\R^2\\) is an output: \\(T\\) is onto, and still not one-to-one."],
            ],
        };
    },

    // The same null space (a line of inputs) and different column spaces
    // (two planes of outputs).
    "cx5-same-nul"(v) {
        const A = parseMatrix(v.a).map((r) => r.slice()), B = parseMatrix(v.b).map((r) => r.slice());
        const n = primitive(solve(A, null).basis[0]);
        const pa = rref(A).pivots.map((j) => col(A, j)), pb = rref(B).pivots.map((j) => col(B, j));
        const na = primitive(cross(pa[0], pa[1])), nb = primitive(cross(pb[0], pb[1]));
        const meet = primitive(cross(na, nb));
        // A column of B that is not in Col A: the witness that the planes differ.
        const j = [0, 1, 2].find((c) => !dot(na, col(B, c)).isZero());
        const witness = col(B, j), side = dot(na, witness);
        return {
            caption: "Inputs and outputs are drawn apart. In the domain, \\(A\\) and \\(B\\) send the same line to \\(\\vec{0}\\); in the codomain, their outputs fill two different planes.",
            panels: [
                { kind: "space", heading: "Inputs: \\(\\R^3\\) (the domain)", lines: [{ dir: nums(n), cls: "fc", name: "\\operatorname{Nul} A = \\operatorname{Nul} B" }], vectors: [{ to: nums(n), cls: "fc", name: tv(n) }] },
                {
                    kind: "space", heading: "Outputs: \\(\\R^3\\) (the codomain)",
                    planes: [{ u: nums(pa[0]), v: nums(pa[1]), cls: "fa", name: "\\operatorname{Col} A" }, { u: nums(pb[0]), v: nums(pb[1]), cls: "fb", name: "\\operatorname{Col} B" }],
                    lines: [{ dir: nums(meet), cls: "fe", text: "the line where the planes meet" }],
                    vectors: [...pa.map((c) => ({ to: nums(c), cls: "fa" })), ...pb.map((c) => ({ to: nums(c), cls: "fb" }))],
                    keys: [{ cls: "fa", type: "vec", text: "the pivot columns of \\(A\\)" }, { cls: "fb", type: "vec", text: "the pivot columns of \\(B\\)" }],
                },
            ],
            words: [
                ["The common null space", `\\(\\operatorname{Nul} A = \\operatorname{Nul} B = ${span(n)}\\), a line in the domain.`],
                ["The column space of \\(A\\)", `The plane \\(${equation(na)}\\) in the codomain.`],
                ["The column space of \\(B\\)", `The plane \\(${equation(nb)}\\), a different one: they meet only in the line \\(${span(meet)}\\).`],
                ["A witness", `Column ${j + 1} of \\(B\\), \\(${tv(witness)}\\), is not in \\(\\operatorname{Col} A\\): put into \\(${equation(na).replace(" = 0", "")}\\) it gives \\(${side.tex()}\\), not 0.`],
            ],
        };
    },

    // The unit square and its image: the same area, other lengths.
    "cx6-area-length"(v) {
        const A = parseMatrix(v.a).map((r) => r.slice());
        const c1 = col(A, 0), c2 = col(A, 1);
        const s1 = dot(c1, c1), s2 = dot(c2, c2);
        const [a, b, c, d] = [A[0][0], A[0][1], A[1][0], A[1][1]];
        const paren = (q) => `(${q.tex()})`;
        return {
            caption: "The unit square and its image under \\(T\\). The image has the area of the square, and its sides do not have the length of the sides of the square.",
            panels: [{
                kind: "plane", heading: "The plane \\(\\R^2\\)", grid: true,
                polygons: [{ points: [[0, 0], [1, 0], [1, 1], [0, 1]], cls: "square", text: "the unit square" }, { points: [[0, 0], nums(c1), nums(c1.map((x, i) => x.add(c2[i]))), nums(c2)], cls: "image", text: "its image" }],
                vectors: [{ to: nums(c1), cls: "fc", name: "T(\\vec{e}_1)" }, { to: nums(c2), cls: "fb", name: "T(\\vec{e}_2)" }],
            }],
            words: [
                ["Area", `The unit square has area 1, and so has its image: \\(|\\det A| = |${paren(a)}${paren(d)} - ${paren(b)}${paren(c)}| = 1\\).`],
                ["Lengths", `\\(\\|T(\\vec{e}_1)\\|^2 = ${paren(a)}^2 + ${paren(c)}^2 = ${s1.tex()}\\), so \\(\\|T(\\vec{e}_1)\\| = ${exactRoot(s1)}\\); \\(\\|T(\\vec{e}_2)\\|^2 = ${paren(b)}^2 + ${paren(d)}^2 = ${s2.tex()}\\), so \\(\\|T(\\vec{e}_2)\\| = ${exactRoot(s2)}\\). Both \\(\\vec{e}_1\\) and \\(\\vec{e}_2\\) have length 1.`],
                ["So", "\\(T\\) keeps every area and changes these lengths: a determinant of 1 says nothing about lengths."],
            ],
        };
    },

    // A chain that goes round three probability vectors for ever.
    "cx9-no-convergence"(v) {
        const T = parseMatrix(v.t).map((r) => r.slice()), s = parseVector(v.s), start = parseVector(v.v);
        const one = mulVec(T, start), two = mulVec(T, one);
        const edges = [];
        for (let from = 0; from < 3; from++) for (let to = 0; to < 3; to++) if (!T[to][from].isZero()) edges.push({ from, to, name: T[to][from].tex() });
        return {
            caption: "On the left, the three states with the probability of each move. On the right, each point of the triangle is a probability vector \\((p_1, p_2, p_3)\\): a corner is the chain surely in one state.",
            panels: [
                { kind: "graph", heading: "The chain: its states and its moves", edges, keys: [{ cls: "fd", type: "vec", text: "a move, with its probability" }] },
                {
                    kind: "simplex", heading: "Probability vectors",
                    orbit: [{ at: nums(start), name: "\\vec{v}" }, { at: nums(one), name: "T\\vec{v}" }, { at: nums(two), name: "T^2\\vec{v}" }],
                    points: [{ at: nums(s), cls: "fc", name: "\\vec{s}" }],
                    keys: [{ cls: "fd", type: "vec", text: "one step of the chain" }, { cls: "fc", type: "pt", text: "the steady state \\(\\vec{s}\\)" }],
                },
            ],
            words: [
                ["The orbit of \\(\\vec{v}\\)", `\\(\\vec{v} = ${tv(start)}\\), \\(T\\vec{v} = ${tv(one)}\\), \\(T^2\\vec{v} = ${tv(two)}\\), and \\(T^3\\vec{v} = \\vec{v}\\): three different vectors, visited in turn for ever.`],
                ["The steady state", `\\(\\vec{s} = ${tv(s)}\\), with \\(T\\vec{s} = \\vec{s}\\); it is the only one.`],
                ["No convergence", "The vectors \\(T^k\\vec{v}\\) never leave those three points, and none of them is \\(\\vec{s}\\): they do not approach the steady state."],
            ],
        };
    },

    // P² = P, and the residual is not perpendicular to the line: beside it,
    // the perpendicular from b.
    "cx10-oblique-projection"(v) {
        const P = parseMatrix(v.p).map((r) => r.slice()), b = parseVector(v.b);
        const d = primitive([0, 1].map((j) => col(P, j)).find((c) => !isZero(c)));
        const Pb = mulVec(P, b), residual = sub(b, Pb);
        const foot = times(dot(b, d).div(dot(d, d)), d), drop = sub(b, foot);
        const slant = dot(residual, d);
        return {
            caption: "\\(P\\) sends \\(\\vec{b}\\) onto the line \\(W = \\operatorname{Col} P\\), along a slanted direction. The grey dashed segment is the perpendicular from \\(\\vec{b}\\) to \\(W\\), for comparison.",
            panels: [{
                kind: "plane", heading: "The plane \\(\\R^2\\)", grid: true,
                lines: [{ dir: nums(d), cls: "fa", name: "W" }],
                segments: [{ from: nums(b), to: nums(Pb), cls: "fc", text: "the residual \\(\\vec{b} - P\\vec{b}\\)" }, { from: nums(b), to: nums(foot), cls: "fe", text: "the perpendicular from \\(\\vec{b}\\) to \\(W\\)" }],
                vectors: [{ to: nums(b), cls: "fd", name: "\\vec{b}" }, { to: nums(Pb), cls: "fc", name: "P\\vec{b}" }],
                points: [{ at: nums(foot), cls: "fe", name: "\\vec{b}_{\\parallel}" }],
            }],
            words: [
                ["The line \\(W\\)", `\\(W = \\operatorname{Col} P = ${span(d)}\\).`],
                ["What \\(P\\) does", `\\(\\vec{b} = ${tv(b)}\\) and \\(P\\vec{b} = ${tv(Pb)}\\), on \\(W\\). The residual is \\(\\vec{b} - P\\vec{b} = ${tv(residual)}\\).`],
                ["Not perpendicular", `\\((\\vec{b} - P\\vec{b}) \\cdot ${tv(d)} = ${slant.tex()}\\), not 0: the residual is not perpendicular to \\(W\\).`],
                ["The perpendicular", `The orthogonal projection of \\(\\vec{b}\\) onto \\(W\\) is \\(\\vec{b}_{\\parallel} = ${tv(foot)}\\), a different point from \\(P\\vec{b}\\); there \\(\\vec{b} - \\vec{b}_{\\parallel} = ${tv(drop)}\\) is perpendicular to \\(W\\).`],
                ["Still a projection", "\\(P^2 = P\\): \\(P\\) leaves every vector of \\(W\\) where it is. It projects onto \\(W\\), but not orthogonally."],
            ],
        };
    },
};

export const hasFigure = (id) => Object.prototype.hasOwnProperty.call(FIGURES, id);

// The picture as data, or null: a picture is never worth an error.  Every
// number must be finite, or there is no picture.
export function figureOf(id, values) {
    if (!hasFigure(id)) return null;
    try {
        const fig = FIGURES[id](values || {});
        const finite = (x) => (Array.isArray(x) ? x.every(finite) : typeof x !== "number" || Number.isFinite(x));
        const ok = fig.panels.every((p) => ["planes", "lines", "segments", "vectors", "points", "polygons", "orbit"].every((k) => (p[k] || []).every((item) => Object.values(item).every(finite))));
        return ok ? fig : null;
    } catch (error) {
        return null;
    }
}

// Every name a picture shows as a label, in TeX.
export function namesOf(fig) {
    const out = new Set();
    for (const p of fig.panels) {
        for (const k of ["planes", "lines", "segments", "vectors", "points", "orbit", "edges"]) for (const item of p[k] || []) if (item.name) out.add(item.name);
        if (p.kind === "space") ["x_1", "x_2", "x_3"].forEach((x) => out.add(x));
    }
    return [...out];
}

// ------------------------------------------------------------- the drawing

const W = 360;
const unit2 = (x, y) => { const L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
const named = (item) => ({ tex: item.name });

// An arrow in the drawing, from (ax, ay) to (bx, by).
function arrowOn(group, canvas, cls, ax, ay, bx, by) {
    const g = svgEl("g", { class: `fig-vec ${cls}` });
    const L = Math.hypot(bx - ax, by - ay);
    if (L < 1) {
        g.append(svgEl("circle", { cx: bx, cy: by, r: 3.5 }));
    } else {
        const ux = (bx - ax) / L, uy = (by - ay) / L, h = Math.min(10, L / 2);
        g.append(svgEl("line", { x1: ax, y1: ay, x2: bx - ux * h * 0.8, y2: by - uy * h * 0.8 }));
        g.append(svgEl("polygon", { class: "head", points: `${bx},${by} ${bx - ux * h - uy * h * 0.45},${by - uy * h + ux * h * 0.45} ${bx - ux * h + uy * h * 0.45},${by - uy * h - ux * h * 0.45}` }));
    }
    canvas.reserve([bx - 7, by - 7, bx + 7, by + 7]);
    group.append(g);
    return L < 1 ? [0.7, -0.7] : [(bx - ax) / L, (by - ay) / L];
}

// A panel of the plane R²: equal scales, the axes, and the whole numbers
// as a grid when there are few of them.
function planePanel(panel) {
    const pts = [[0, 0]];
    for (const p of panel.polygons || []) pts.push(...p.points);
    for (const s of panel.segments || []) pts.push(s.from, s.to);
    for (const a of panel.vectors || []) pts.push(a.to);
    for (const p of panel.points || []) pts.push(p.at);
    let x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
    const pad = Math.max(0.8, 0.14 * Math.max(x1 - x0, y1 - y0));
    x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    // Not a thin strip, and not taller than wide.
    const grow = (lo, hi, to) => { const mid = (lo + hi) / 2; return [mid - to / 2, mid + to / 2]; };
    if (y1 - y0 < 0.55 * (x1 - x0)) [y0, y1] = grow(y0, y1, 0.55 * (x1 - x0));
    if (y1 - y0 > 1.05 * (x1 - x0)) [x0, x1] = grow(x0, x1, (y1 - y0) / 1.05);
    const scale = W / (x1 - x0), H = (y1 - y0) * scale;
    const X = (x) => (x - x0) * scale, Y = (y) => (y1 - y) * scale;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H.toFixed(1)}`, class: "pee-picture fig-picture", "aria-hidden": "true", focusable: "false" });
    const canvas = makeCanvas(W, H, svg);
    const draw = (math) => {
        svg.textContent = "";
        canvas.begin(math);
        const grid = svgEl("g", { class: "grid" }), axes = svgEl("g", { class: "axes" }), shapes = svgEl("g"), lines = svgEl("g"), marks = svgEl("g");
        if (panel.grid && x1 - x0 <= 16) {
            for (let x = Math.ceil(x0); x <= x1; x++) if (x) grid.append(svgEl("line", { x1: X(x), y1: 0, x2: X(x), y2: H }));
            for (let y = Math.ceil(y0); y <= y1; y++) if (y) grid.append(svgEl("line", { x1: 0, y1: Y(y), x2: W, y2: Y(y) }));
        }
        axes.append(svgEl("line", { x1: 0, y1: Y(0), x2: W, y2: Y(0) }), svgEl("line", { x1: X(0), y1: 0, x2: X(0), y2: H }));
        svg.append(grid, axes, shapes, lines, marks);
        const later = [];
        for (const p of panel.polygons || []) shapes.append(svgEl("polygon", { class: p.cls, points: p.points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ") }));
        const far = 2 * Math.hypot(x1 - x0, y1 - y0);
        for (const l of panel.lines || []) {
            const [ux, uy] = unit2(l.dir[0], l.dir[1]);
            lines.append(svgEl("line", { class: `fig-line ${l.cls}`, x1: X(-far * ux), y1: Y(-far * uy), x2: X(far * ux), y2: Y(far * uy) }));
            // Its name where the line leaves the picture, on the side with more room.
            const reach = Math.min(...[[x0, x1, ux], [y0, y1, uy]].map(([lo, hi, u]) => (Math.abs(u) < 1e-9 ? Infinity : Math.max(lo / u, hi / u)))) * 0.86;
            if (l.name) later.push(() => canvas.label(l.cls, named(l), X(reach * ux), Y(reach * uy), uy, ux, 1, 4));
        }
        for (const s of panel.segments || []) lines.append(svgEl("line", { class: `fig-seg ${s.cls}`, x1: X(s.from[0]), y1: Y(s.from[1]), x2: X(s.to[0]), y2: Y(s.to[1]) }));
        for (const a of panel.vectors || []) {
            const [ux, uy] = arrowOn(marks, canvas, a.cls, X(0), Y(0), X(a.to[0]), Y(a.to[1]));
            if (a.name) later.push(() => canvas.label(a.cls, named(a), X(a.to[0]), Y(a.to[1]), ux, uy, 1, 17));
        }
        for (const p of panel.points || []) {
            marks.append(svgEl("circle", { class: `fig-pt ${p.cls}`, cx: X(p.at[0]), cy: Y(p.at[1]), r: 4.5 }));
            canvas.reserve([X(p.at[0]) - 6, Y(p.at[1]) - 6, X(p.at[0]) + 6, Y(p.at[1]) + 6]);
            if (p.name) later.push(() => canvas.label(p.cls, named(p), X(p.at[0]), Y(p.at[1]), 0.5, 0.85, -1));
        }
        later.forEach((place) => place());
    };
    return { node: canvas.node, draw };
}

// A panel of R³, seen from the side and a little from above, turned about
// the vertical axis by `angle` degrees.  No perspective: parallel lines
// stay parallel, as in the figures of the notes.
const TILT = 24 * Math.PI / 180;
const viewOf = (angle) => {
    const t = angle * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), cp = Math.cos(TILT), sp = Math.sin(TILT);
    return { right: [-sn, cs, 0], up: [-cs * sp, -sn * sp, cp], toward: [cs * cp, sn * cp, sp] };
};
const dot3 = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const len3 = (u) => Math.hypot(u[0], u[1], u[2]);
const cross3 = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const scale3 = (k, u) => u.map((x) => k * x);
// The angle from which the picture reads best: no plane seen edge-on, no
// line or vector seen end-on.
export function bestAngle(panel) {
    let best = 30, bestScore = -1;
    for (let angle = 10; angle < 360; angle += 10) {
        const { toward } = viewOf(angle);
        const scores = [];
        for (const p of panel.planes || []) { const n = cross3(p.u, p.v); scores.push(Math.abs(dot3(n, toward)) / (len3(n) || 1)); }
        for (const item of [...(panel.lines || []).map((l) => l.dir), ...(panel.vectors || []).map((a) => a.to)]) {
            const L = len3(item);
            if (L > 1e-9) scores.push(Math.sqrt(Math.max(0, 1 - (dot3(item, toward) / L) ** 2)));
        }
        const score = scores.length ? Math.min(...scores) : 1;
        if (score > bestScore + 1e-9) { best = angle; bestScore = score; }
    }
    return best;
}
function spacePanel(panel) {
    const H = 320;
    const tips = [...(panel.vectors || []).map((a) => a.to), ...(panel.segments || []).flatMap((s) => [s.from, s.to])];
    const R = Math.max(1, ...tips.map(len3)) * 1.1;
    // (the corners of a patch of a plane reach further than the axes)
    const k = (Math.min(W, H) / 2 - 14) / (R * ((panel.planes || []).length ? 1.45 : 1.3));
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "pee-picture fig-picture", "aria-hidden": "true", focusable: "false" });
    const canvas = makeCanvas(W, H, svg);
    const draw = (math, angle) => {
        const { right, up } = viewOf(angle);
        const at = (p) => [W / 2 + k * dot3(p, right), H / 2 - k * dot3(p, up)];
        svg.textContent = "";
        canvas.begin(math);
        const planes = svgEl("g"), axes = svgEl("g", { class: "fig-axes" }), lines = svgEl("g"), marks = svgEl("g");
        svg.append(planes, axes, lines, marks);
        const later = [];
        for (const p of panel.planes || []) {
            // A square patch of the plane, about the origin.
            const e = scale3(1 / (len3(p.u) || 1), p.u);
            const g0 = p.v.map((x, i) => x - dot3(p.v, e) * e[i]), f = scale3(1 / (len3(g0) || 1), g0);
            const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => at(e.map((x, i) => R * (a * x + b * f[i]))));
            planes.append(svgEl("polygon", { class: `fig-plane ${p.cls}`, points: corners.map(([x, y]) => `${x},${y}`).join(" ") }));
        }
        ["x_1", "x_2", "x_3"].forEach((name, i) => {
            const axis = [0, 0, 0].map((_, j) => (i === j ? R * 1.25 : 0));
            const [ax, ay] = at(scale3(-1, axis)), [bx, by] = at(axis);
            axes.append(svgEl("line", { x1: ax, y1: ay, x2: bx, y2: by }));
            const [ux, uy] = unit2(bx - ax, by - ay);
            later.push(() => canvas.label("fe", { tex: name }, bx, by, ux, uy, 0));
        });
        for (const l of panel.lines || []) {
            const d = scale3((R * 1.35) / (len3(l.dir) || 1), l.dir);
            const [ax, ay] = at(scale3(-1, d)), [bx, by] = at(d);
            lines.append(svgEl("line", { class: `fig-line ${l.cls}`, x1: ax, y1: ay, x2: bx, y2: by }));
            const [ux, uy] = unit2(bx - ax, by - ay);
            if (l.name) later.push(() => canvas.label(l.cls, named(l), ax + 0.93 * (bx - ax), ay + 0.93 * (by - ay), -uy, ux, 1));
        }
        for (const s of panel.segments || []) {
            const [ax, ay] = at(s.from), [bx, by] = at(s.to);
            lines.append(svgEl("line", { class: `fig-seg ${s.cls}`, x1: ax, y1: ay, x2: bx, y2: by }));
        }
        const [ox, oy] = at([0, 0, 0]);
        for (const a of panel.vectors || []) {
            const [bx, by] = at(a.to);
            const [ux, uy] = arrowOn(marks, canvas, a.cls, ox, oy, bx, by);
            if (a.name) later.push(() => canvas.label(a.cls, named(a), bx, by, ux, uy, 1));
        }
        later.forEach((place) => place());
    };
    return { node: canvas.node, draw, turns: true, angle: bestAngle(panel) };
}

// The probability vectors (p1, p2, p3): a triangle whose corners are the
// three states.
function simplexPanel(panel) {
    const H = 300, corner = [[42, 258], [318, 258], [180, 26]];
    const at = (p) => [0, 1].map((c) => p[0] * corner[0][c] + p[1] * corner[1][c] + p[2] * corner[2][c]);
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "pee-picture fig-picture", "aria-hidden": "true", focusable: "false" });
    const canvas = makeCanvas(W, H, svg);
    const draw = (math) => {
        svg.textContent = "";
        canvas.begin(math);
        svg.append(svgEl("polygon", { class: "fig-simplex", points: corner.map(([x, y]) => `${x},${y}`).join(" ") }));
        const marks = svgEl("g");
        svg.append(marks);
        const later = [];
        corner.forEach(([x, y], i) => later.push(() => canvas.label("fe", `state ${i + 1}`, x, y, i === 2 ? 0 : i ? 0.4 : -0.4, i === 2 ? -1 : 1, 0)));
        const orbit = panel.orbit || [];
        orbit.forEach((p, i) => {
            const [ax, ay] = at(p.at), [bx, by] = at(orbit[(i + 1) % orbit.length].at);
            const [ux, uy] = unit2(bx - ax, by - ay);
            arrowOn(marks, canvas, "fd", ax + 8 * ux, ay + 8 * uy, bx - 8 * ux, by - 8 * uy);
        });
        const cx = (corner[0][0] + corner[1][0] + corner[2][0]) / 3, cy = (corner[0][1] + corner[1][1] + corner[2][1]) / 3;
        for (const p of orbit) {
            const [x, y] = at(p.at);
            marks.append(svgEl("circle", { class: "fig-pt fd", cx: x, cy: y, r: 5 }));
            canvas.reserve([x - 7, y - 7, x + 7, y + 7]);
            const [ux, uy] = unit2(x - cx, y - cy);
            later.push(() => canvas.label("fd", named(p), x, y, ux, uy, 1));
        }
        for (const p of panel.points || []) {
            const [x, y] = at(p.at);
            marks.append(svgEl("circle", { class: `fig-pt ring ${p.cls}`, cx: x, cy: y, r: 6 }));
            canvas.reserve([x - 8, y - 8, x + 8, y + 8]);
            later.push(() => canvas.label(p.cls, named(p), x, y, 0, 1, 0));
        }
        later.forEach((place) => place());
    };
    return { node: canvas.node, draw };
}

// The three states and the moves between them, each with its probability.
function graphPanel(panel) {
    const H = 250, node = [[72, 196], [288, 196], [180, 56]], r = 19;
    const mid = [180, 150];
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "pee-picture fig-picture", "aria-hidden": "true", focusable: "false" });
    const canvas = makeCanvas(W, H, svg);
    const draw = (math) => {
        svg.textContent = "";
        canvas.begin(math);
        const edges = svgEl("g"), nodes = svgEl("g");
        svg.append(edges, nodes);
        node.forEach(([x, y], i) => {
            nodes.append(svgEl("circle", { class: "fig-node", cx: x, cy: y, r }), svgEl("text", { class: "fig-node-name", x, y: y + 5, "text-anchor": "middle" }, String(i + 1)));
            canvas.reserve([x - r, y - r, x + r, y + r]);
        });
        const later = [];
        for (const e of panel.edges || []) {
            const [ax, ay] = node[e.from], [bx, by] = node[e.to];
            if (e.from === e.to) {
                // A move from a state to itself: a loop on the outer side.
                const [ux, uy] = unit2(ax - mid[0], ay - mid[1]);
                const cx = ax + (r + 9) * ux, cy = ay + (r + 9) * uy;
                edges.append(svgEl("circle", { class: "fig-edge", cx, cy, r: 13 }));
                later.push(() => canvas.label("fd", named(e), cx + 13 * ux, cy + 13 * uy, ux, uy, 0));
                continue;
            }
            // A curve bending to its left, so that the two directions between
            // two states do not lie on each other.
            const [ux, uy] = unit2(bx - ax, by - ay);
            const [nx, ny] = [uy, -ux];
            const qx = (ax + bx) / 2 + 30 * nx, qy = (ay + by) / 2 + 30 * ny;
            const [sx, sy] = unit2(qx - ax, qy - ay), [tx, ty] = unit2(qx - bx, qy - by);
            const [x1, y1] = [ax + r * sx, ay + r * sy], [x2, y2] = [bx + (r + 2) * tx, by + (r + 2) * ty];
            edges.append(svgEl("path", { class: "fig-edge", d: `M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}` }));
            const h = 9;
            edges.append(svgEl("polygon", { class: "fig-edge-head", points: `${x2},${y2} ${x2 + tx * h - ty * h * 0.45},${y2 + ty * h + tx * h * 0.45} ${x2 + tx * h + ty * h * 0.45},${y2 + ty * h - tx * h * 0.45}` }));
            const [mx, my] = [0.25 * x1 + 0.5 * qx + 0.25 * x2, 0.25 * y1 + 0.5 * qy + 0.25 * y2];
            canvas.reserve([mx - 3, my - 3, mx + 3, my + 3]);
            later.push(() => canvas.label("fd", named(e), mx, my, nx, ny, 0));
        }
        later.forEach((place) => place());
    };
    return { node: canvas.node, draw };
}

const PANELS = { plane: planePanel, space: spacePanel, simplex: simplexPanel, graph: graphPanel };

// What each drawn thing is, beside its colour: the key under a panel.
function keysOf(panel) {
    const keys = [];
    const add = (type, item) => { if (item.name || item.text) keys.push({ cls: item.cls || "fd", type, text: item.text || `\\(${item.name}\\)` }); };
    (panel.polygons || []).forEach((p) => add(p.cls, p));
    (panel.planes || []).forEach((p) => add("plane", p));
    (panel.lines || []).forEach((l) => add("line", l));
    (panel.segments || []).forEach((s) => add("seg", s));
    (panel.vectors || []).forEach((a) => add("vec", a));
    (panel.points || []).filter((p) => panel.kind !== "simplex").forEach((p) => add("pt", p));
    return [...keys, ...(panel.keys || [])];
}

// The picture in the page: a section to put after the feedback.  Typeset
// it (app.typeset), then call its draw(): the names in the drawings are
// copies of names typeset once (nameCache), so they need that first pass.
export async function renderFigure(app, id, values) {
    const fig = figureOf(id, values);
    if (!fig) return null;
    const { el } = app;
    const drawings = [];
    const redraw = () => drawings.forEach((d) => d.draw(cache.math, d.angle));
    const cache = nameCache(app, redraw);
    namesOf(fig).forEach(cache.add);
    const uid = `fig-${id}`;
    const section = el("section", { class: "construct-figure", tabindex: "-1", "aria-labelledby": `${uid}-title` },
        el("h4", { id: `${uid}-title` }, "A picture of your construction"), el("p", { class: "math" }, fig.caption));
    const panels = el("div", { class: `figure-panels${fig.panels.length > 1 ? " two" : ""}` });
    fig.panels.forEach((panel, i) => {
        const made = PANELS[panel.kind](panel);
        drawings.push(made);
        const box = el("figure", { class: "pee-figure figure-panel" }, el("h5", { class: "panel-title math names" }, panel.heading));
        if (made.turns) {
            // A picture of R³ is turned with a slider (arrow keys work too).
            const sid = `${uid}-turn-${i}`;
            const input = el("input", { type: "range", id: sid, min: "0", max: "350", step: "10", value: String(made.angle), "aria-valuetext": `turned ${made.angle} degrees` });
            input.addEventListener("input", () => {
                made.angle = Number(input.value);
                input.setAttribute("aria-valuetext", `turned ${made.angle} degrees`);
                made.draw(cache.math, made.angle);
            });
            box.append(el("div", { class: "pee-slider figure-turn" }, el("label", { for: sid }, "Turn the picture"), input, el("span", {})));
        }
        box.append(made.node);
        const keys = keysOf(panel);
        if (keys.length) box.append(el("figcaption", {}, el("p", { class: "pee-legend math names" }, ...keys.flatMap((k) => [el("span", { class: k.type === "square" || k.type === "image" ? `key ${k.type}-key` : `key fig-key fig-key-${k.type} ${k.cls}` }, k.text), " "]))));
        panels.append(box);
    });
    section.append(panels, cache.holder,
        el("h5", { class: "readouts-title" }, "What the picture shows, in words"),
        el("dl", { class: "pee-readouts math" }, ...fig.words.flatMap(([term, text]) => [el("dt", {}, term), el("dd", { "data-plain": untex(text) }, text)])),
        el("p", { class: "help" }, "The picture explains the check; it does not decide it. The conditions above were checked exactly, with your numbers."));
    section.draw = redraw;
    // The labels keep their size when a picture changes its own: place them again.
    if (window.ResizeObserver) {
        let width = 0;
        new ResizeObserver(() => {
            const now = panels.clientWidth;
            if (!now || Math.abs(now - width) < 3) return;
            const first = !width;
            width = now;
            if (!first) redraw();
        }).observe(panels);
    }
    return section;
}
