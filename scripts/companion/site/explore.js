// Predict–Explore–Explain, in "Help me visualize" (scripts/COMPANION.md).
//
// The student first predicts (a multiple-choice question); only then does
// the picture appear: a family of 2 x 2 matrices T(x) = Ax, changed with
// sliders, drawn as the unit square and its image, the images of e1 and e2,
// and the lines and vectors an activity adds.  Everything the picture shows
// is also written out in words beside it.  Then the student explains (in
// their own words if they like, kept on the page only), reads the authored
// explanation and answers a follow-up question.  The activities are written
// in content/chN.toml ([[explore]]).

import { presentChoices } from "./shuffle.js";

// ------------------------------------------------------------- formulas
//
// The entries of the matrix are formulas in the sliders: numbers, + - * /
// ^, parentheses, sin cos tan sqrt abs, pi, and deg (pi/180).  content.py
// accepts the same at build time.

const FUNCTIONS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs };
const CONSTANTS = { pi: Math.PI, deg: Math.PI / 180 };

export function compile(text) {
    const src = String(text);
    const tokens = src.match(/\d+\.?\d*|\.\d+|[a-z]+|\*\*|[-+*/^()]|\S/g) || [];
    let i = 0;
    const peek = () => tokens[i];
    const take = (t) => {
        if (tokens[i] !== t) throw new Error(`"${src}": expected ${t}`);
        i++;
    };
    function sum() {
        let f = product();
        while (peek() === "+" || peek() === "-") {
            const op = tokens[i++], a = f, b = product();
            f = op === "+" ? (e) => a(e) + b(e) : (e) => a(e) - b(e);
        }
        return f;
    }
    function product() {
        let f = signed();
        while (peek() === "*" || peek() === "/") {
            const op = tokens[i++], a = f, b = signed();
            f = op === "*" ? (e) => a(e) * b(e) : (e) => a(e) / b(e);
        }
        return f;
    }
    function signed() {
        if (peek() === "-") { i++; const a = signed(); return (e) => -a(e); }
        if (peek() === "+") { i++; return signed(); }
        return power();
    }
    function power() {
        const a = atom();
        if (peek() === "^" || peek() === "**") { i++; const b = signed(); return (e) => Math.pow(a(e), b(e)); }
        return a;
    }
    function atom() {
        const t = tokens[i++];
        if (t === undefined) throw new Error(`"${src}" ends too soon`);
        if (t === "(") { const a = sum(); take(")"); return a; }
        if (/^[\d.]/.test(t)) { const v = Number(t); return () => v; }
        if (/^[a-z]+$/.test(t)) {
            if (FUNCTIONS[t]) { take("("); const a = sum(); take(")"); const fn = FUNCTIONS[t]; return (e) => fn(a(e)); }
            if (t in CONSTANTS) { const v = CONSTANTS[t]; return () => v; }
            return (e) => {
                if (!(t in e)) throw new Error(`"${src}": unknown name ${t}`);
                return e[t];
            };
        }
        throw new Error(`"${src}": unexpected ${t}`);
    }
    const f = sum();
    if (i !== tokens.length) throw new Error(`"${src}": unexpected ${tokens[i]}`);
    return f;
}

// --------------------------------------------------------------- numbers

const TINY = 1e-9;
const near = (x, y) => Math.abs(x - y) < TINY;
// 3 decimals at most, a true minus sign, no "-0".
export function fmt(x) {
    const r = Math.round(x * 1000) / 1000;
    return (Math.abs(r) < TINY ? "0" : String(r)).replace("-", "−");
}
const pair = (v) => `(${fmt(v[0])}, ${fmt(v[1])})`;
const len = (v) => Math.hypot(v[0], v[1]);
const apply = (A, v) => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]];

// The values of an activity at one setting of the sliders.
function evaluate(act, fns, env) {
    const A = fns.matrix.map((f) => f(env));
    const vectors = fns.vectors.map(([fx, fy], k) => {
        const spec = act.vectors[k] || {};
        const x = [fx(env), fy(env)];
        // An orbit: x, Ax, A^2 x, ... (a Markov chain).
        const orbit = [x];
        for (let j = 0; j < (spec.steps || 0); j++) orbit.push(apply(A, orbit[orbit.length - 1]));
        return { x, y: apply(A, x), label: spec.label || "x", image: spec.image || "", orbit: spec.steps ? orbit : null, hideInput: !!spec.hide_input };
    });
    return {
        A,
        e1: [A[0], A[2]],
        e2: [A[1], A[3]],
        det: A[0] * A[3] - A[1] * A[2],
        b: fns.rhs.length ? fns.rhs.map((f) => f(env)) : null,
        lines: fns.lines.map(([fx, fy], k) => ({ dir: [fx(env), fy(env)], label: (act.lines[k] || {}).label || "", color: (act.lines[k] || {}).color || "mustard" })),
        points: fns.points.map(([fx, fy], k) => ({ at: [fx(env), fy(env)], label: (act.points[k] || {}).label || "" })),
        vectors,
    };
}

// The names in the picture and the words: the transformation's letter, the
// columns (T(e₁), or names of their own such as u and v), and the image of
// a vector (T(x), or a name of its own such as su + tv).
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n) => String(n).replace(/\d/g, (d) => SUB[d]);
function namesOf(act) {
    const name = act.name || "T";
    const [c1, c2] = act.columns || [`${name}(e₁)`, `${name}(e₂)`];
    return { name, c1, c2, image: (w) => w.image || `${name}(${w.label})` };
}

// The values each slider takes: all of them, or 41 spread out.
function sliderValues(p) {
    const n = Math.round((p.max - p.min) / p.step);
    const count = Math.min(n, 40);
    return Array.from({ length: count + 1 }, (_, k) => p.min + Math.round((k * n) / count) * p.step);
}

// One view for all settings of the sliders, so that the picture does not
// rescale while a slider moves: the box around every point drawn, at any
// setting, and around the square [-1.25, 1.25]^2; or the activity's `view`.
function viewBox(act, fns) {
    if (act.view) return act.view.slice();
    const lists = act.params.map(sliderValues);
    let total = lists.reduce((n, l) => n * l.length, 1);
    const pick = total > 20000 ? lists.map((l) => [l[0], l[Math.floor(l.length / 2)], l[l.length - 1]]) : lists;
    let [x0, x1, y0, y1] = [-1.25, 1.25, -1.25, 1.25];
    const take = ([x, y]) => {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    };
    const walk = (k, env) => {
        if (k === act.params.length) {
            const v = evaluate(act, fns, env);
            if (act.picture !== "plain") [v.e1, v.e2, [v.e1[0] + v.e2[0], v.e1[1] + v.e2[1]]].forEach(take);
            v.vectors.forEach((w) => { if (!w.hideInput) take(w.x); take(w.y); (w.orbit || []).forEach(take); });
            v.points.forEach((pt) => take(pt.at));
            return;
        }
        for (const value of pick[k]) walk(k + 1, Object.assign({}, env, { [act.params[k].name]: value }));
    };
    walk(0, {});
    const m = 0.35;
    return [x0 - m, x1 + m, y0 - m, y1 + m];
}

// ---------------------------------------------------------------- picture

const NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text !== undefined) node.textContent = text;
    return node;
}

// picture "square" (the default): the unit square and its image, the
// columns, lines, points and vectors; with grid = true, also the image of
// the whole grid of whole numbers (the coordinate grid of the columns).
// picture "plain": the lines, points, vectors and orbits only.  picture
// "rows": the row picture of the system A x = b, one line per equation,
// and the solution.
function makePicture(view, act) {
    let [x0, x1, y0, y1] = view;
    const rows = act.picture === "rows", plain = act.picture === "plain", square = !rows && !plain;
    const W = 360;
    // Equal scales on both axes; a tall view is widened instead of growing
    // taller than 1.1 times its width.
    let scale = W / (x1 - x0);
    if ((y1 - y0) * scale > 1.1 * W) {
        scale = (1.1 * W) / (y1 - y0);
        const mid = (x0 + x1) / 2, half = W / scale / 2;
        x0 = mid - half; x1 = mid + half;
    }
    const H = (y1 - y0) * scale;
    const X = (x) => (x - x0) * scale, Y = (y) => (y1 - y) * scale;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H.toFixed(1)}`, class: "pee-picture", "aria-hidden": "true", focusable: "false" });
    const grid = svgEl("g", { class: "grid" });
    if (x1 - x0 <= 14) {
        for (let x = Math.ceil(x0); x <= x1; x++) if (x) grid.append(svgEl("line", { x1: X(x), y1: 0, x2: X(x), y2: H }));
        for (let y = Math.ceil(y0); y <= y1; y++) if (y) grid.append(svgEl("line", { x1: 0, y1: Y(y), x2: W, y2: Y(y) }));
    }
    const axes = svgEl("g", { class: "axes" });
    axes.append(svgEl("line", { x1: 0, y1: Y(0), x2: W, y2: Y(0) }), svgEl("line", { x1: X(0), y1: 0, x2: X(0), y2: H }));
    const squareShape = svgEl("polygon", { class: "square", points: [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => `${X(x)},${Y(y)}`).join(" ") });
    const lines = svgEl("g", { class: "lines" });
    const skew = svgEl("g", { class: "skew-grid" });
    const image = svgEl("polygon", { class: "image" });
    const extra = svgEl("g", { class: "extra" });
    const arrows = svgEl("g", { class: "arrows" });
    let placed = [];   // the boxes of the labels drawn so far
    svg.append(grid, axes, ...(square ? [skew, squareShape] : []), lines, ...(square ? [image] : []), extra, arrows);

    // A label near (bx, by): beyond it in the direction (ux, uy), to one
    // side (+1 the clockwise side, -1 the other); if that lands on a label
    // already drawn, the other side, or further out.
    const label = (g, text, bx, by, ux, uy, side) => {
        const w = text.length * 7.2;
        const spot = (sd, out) => {
            const dx = ux * out - uy * sd * 12, dy = uy * out + ux * sd * 12;
            const tx = Math.max(16, Math.min(W - 16, bx + dx)), ty = Math.max(14, Math.min(H - 6, by + dy + 4));
            const anchor = dx > 4 ? "start" : dx < -4 ? "end" : "middle";
            const left = anchor === "start" ? tx : anchor === "end" ? tx - w : tx - w / 2;
            return { tx, ty, anchor, box: [left, ty - 11, left + w, ty + 3] };
        };
        const clash = (b) => placed.some((p) => b[0] < p[2] && p[0] < b[2] && b[1] < p[3] && p[1] < b[3]);
        const tries = [spot(side, 8), spot(-side || 1, 8), spot(side, 26), spot(-side || 1, 26), spot(side, 44)];
        const at = tries.find((t) => !clash(t.box)) || tries[0];
        placed.push(at.box);
        g.append(svgEl("text", { x: at.tx, y: at.ty, "text-anchor": at.anchor }, text));
    };
    const arrow = (from, to, cls, text, side = 0) => {
        const g = svgEl("g", { class: cls });
        const [ax, ay, bx, by] = [X(from[0]), Y(from[1]), X(to[0]), Y(to[1])];
        const L = Math.hypot(bx - ax, by - ay);
        placed.push([bx - 7, by - 7, bx + 7, by + 7]);   // the tip: no label on it
        arrows.append(g);
        if (L < 1) {
            g.append(svgEl("circle", { cx: bx, cy: by, r: 3.5 }));
        } else {
            const ux = (bx - ax) / L, uy = (by - ay) / L, h = Math.min(10, L / 2);
            g.append(svgEl("line", { x1: ax, y1: ay, x2: bx - ux * h * 0.8, y2: by - uy * h * 0.8 }));
            g.append(svgEl("polygon", { class: "head", points: `${bx},${by} ${bx - ux * h - uy * h * 0.45},${by - uy * h + ux * h * 0.45} ${bx - ux * h + uy * h * 0.45},${by - uy * h - ux * h * 0.45}` }));
        }
        // The label is placed once every arrow is drawn (see draw).
        return () => text && label(g, text, bx, by, L < 1 ? 0.7 : (bx - ax) / L, L < 1 ? -0.7 : (by - ay) / L, side);
    };
    const dot = (at, cls, text) => {
        const g = svgEl("g", { class: cls });
        const [bx, by] = [X(at[0]), Y(at[1])];
        g.append(svgEl("circle", { cx: bx, cy: by, r: 4.5 }));
        placed.push([bx - 6, by - 6, bx + 6, by + 6]);
        extra.append(g);
        return () => text && label(g, text, bx, by, 0.7, -0.7, 1);
    };
    // The line a x + b y = c, across the view.
    const rowLine = (a, b, c, cls) => {
        const g = svgEl("g", { class: cls });
        let ends = null;
        if (Math.abs(b) > TINY) ends = [[x0, (c - a * x0) / b], [x1, (c - a * x1) / b]];
        else if (Math.abs(a) > TINY) ends = [[c / a, y0], [c / a, y1]];
        if (ends) g.append(svgEl("line", { x1: X(ends[0][0]), y1: Y(ends[0][1]), x2: X(ends[1][0]), y2: Y(ends[1][1]) }));
        lines.append(g);
        return ends;
    };

    return {
        svg,
        draw(v, names) {
            const [e1, e2] = [v.e1, v.e2];
            lines.textContent = "";
            extra.textContent = "";
            arrows.textContent = "";
            placed = [];
            const later = [];
            if (rows) {
                const [a1, b1, a2, b2] = v.A;
                const ends = [rowLine(a1, b1, v.b[0], "row1"), rowLine(a2, b2, v.b[1], "row2")];
                // Name each line near the left or right edge of the view.
                ends.forEach((e, k) => {
                    if (!e) return;
                    const inside = e.map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]);
                    const [px, py] = inside[k === 0 ? 1 : 0];
                    later.push(() => label(lines.children[k], `(${k + 1})`, X(px), Y(py), k === 0 ? -0.7 : 0.7, k === 0 ? 0.3 : -0.3, k === 0 ? -1 : 1));
                });
                if (Math.abs(v.det) > TINY) {
                    const sol = [(v.b[0] * b2 - b1 * v.b[1]) / v.det, (a1 * v.b[1] - v.b[0] * a2) / v.det];
                    later.push(dot(sol, "solution", "solution"));
                }
            } else {
                if (square) {
                    const s = [e1[0] + e2[0], e1[1] + e2[1]];
                    image.setAttribute("points", [[0, 0], e1, s, e2].map(([x, y]) => `${X(x)},${Y(y)}`).join(" "));
                    // The image of the grid: the lines i·(first column) + t·(second), and the other way.
                    skew.textContent = "";
                    if (act.grid && Math.abs(v.det) > TINY) {
                        const far = 4 * Math.max(Math.abs(x0), Math.abs(x1), Math.abs(y0), Math.abs(y1));
                        for (const [p, d] of [[e1, e2], [e2, e1]]) {
                            const n = len(d);
                            for (let i = -12; i <= 12; i++) {
                                const c = [i * p[0], i * p[1]], t = far / n;
                                skew.append(svgEl("line", { x1: X(c[0] - t * d[0]), y1: Y(c[1] - t * d[1]), x2: X(c[0] + t * d[0]), y2: Y(c[1] + t * d[1]) }));
                            }
                        }
                    }
                }
                for (const line of v.lines) {
                    const d = line.dir, n = len(d);
                    if (n < TINY) continue;
                    const far = 2 * Math.max(Math.abs(x0), Math.abs(x1), Math.abs(y0), Math.abs(y1)) / n;
                    lines.append(svgEl("line", { class: `line-${line.color}`, x1: X(-far * d[0]), y1: Y(-far * d[1]), x2: X(far * d[0]), y2: Y(far * d[1]) }));
                }
                // The segment from a projection back to its vector.
                if ((act.show || []).includes("residual")) {
                    for (const w of v.vectors) extra.append(svgEl("line", { class: "residual", x1: X(w.y[0]), y1: Y(w.y[1]), x2: X(w.x[0]), y2: Y(w.x[1]) }));
                }
                // Each label on the side of its arrow away from the other arrow
                // of the pair (+1 is the clockwise side).
                const away = (u, w) => (u[0] * w[1] - u[1] * w[0] >= 0 ? 1 : -1);
                const s1 = away(e1, e2);
                if (square) later.push(arrow([0, 0], e1, "v1", names.c1, s1), arrow([0, 0], e2, "v2", names.c2, -s1));
            }
            for (const pt of v.points) later.push(dot(pt.at, "pt", pt.label));
            for (const w of v.vectors) {
                if (w.orbit) {
                    const path = svgEl("polyline", { class: "orbit", points: w.orbit.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ") });
                    extra.append(path);
                    w.orbit.forEach((q, j) => {
                        const g = svgEl("g", { class: "orbit-dot" });
                        g.append(svgEl("circle", { cx: X(q[0]), cy: Y(q[1]), r: j === 0 || j === w.orbit.length - 1 ? 4.5 : 3 }));
                        extra.append(g);
                        if (j === 0 || j === w.orbit.length - 1) {
                            placed.push([X(q[0]) - 5, Y(q[1]) - 5, X(q[0]) + 5, Y(q[1]) + 5]);
                            later.push(() => label(g, `${w.label}${sub(j)}`, X(q[0]), Y(q[1]), j === 0 ? -0.7 : 0.7, j === 0 ? 0.7 : -0.7, 1));
                        }
                    });
                    continue;
                }
                const away = (u, z) => (u[0] * z[1] - u[1] * z[0] >= 0 ? 1 : -1);
                const sx = away(w.x, w.y);
                if (!w.hideInput) later.push(arrow([0, 0], w.x, "vx", w.label, sx));
                later.push(arrow([0, 0], w.y, "vy", names.image(w), w.hideInput ? 1 : -sx));
            }
            later.forEach((place) => place());
        },
    };
}

// ------------------------------------------------------- in words

function shapeOf(v) {
    if (Math.abs(v.det) > TINY) return { kind: "parallelogram", text: "a parallelogram that is not flat: the columns have two pivots, so the transformation is one-to-one and onto" };
    if (v.A.some((a) => Math.abs(a) > TINY)) return { kind: "segment", text: "flattened onto a segment: the columns lie on one line, one pivot, so the transformation is neither one-to-one nor onto" };
    return { kind: "point", text: "the single point 0: every input goes to 0" };
}

const dot2 = (u, w) => u[0] * w[0] + u[1] * w[1];
const angleBetween = (u, w) => (Math.acos(Math.max(-1, Math.min(1, dot2(u, w) / (len(u) * len(w))))) * 180) / Math.PI;

// The readouts an activity asks for, as [term, description] pairs of text.
function readouts(act, v, names) {
    const out = [];
    const show = new Set(act.show || []);
    const { c1, c2 } = names;
    if (show.has("matrix")) out.push(["The matrix", `[${fmt(v.A[0])}  ${fmt(v.A[1])};  ${fmt(v.A[2])}  ${fmt(v.A[3])}]`]);
    if (show.has("solutions") && v.b) {
        const [a1, b1, a2, b2] = v.A;
        const eq = (a, b, c) => `${fmt(a)}x + ${fmt(b)}y = ${fmt(c)}`.replace(/\+ −/g, "− ");
        out.push(["The equations", `(1) ${eq(a1, b1, v.b[0])}; (2) ${eq(a2, b2, v.b[1])}`]);
        let text;
        if (Math.abs(v.det) > TINY) {
            text = `exactly one: (x, y) = ${pair([(v.b[0] * b2 - b1 * v.b[1]) / v.det, (a1 * v.b[1] - v.b[0] * a2) / v.det])}, where the two lines cross`;
        } else {
            // Parallel lines: the same line exactly when the augmented rows are proportional.
            const r1 = [a1, b1, v.b[0]], r2 = [a2, b2, v.b[1]];
            const same = Math.abs(r1[0] * r2[2] - r1[2] * r2[0]) < TINY && Math.abs(r1[1] * r2[2] - r1[2] * r2[1]) < TINY && Math.abs(r1[0] * r2[1] - r1[1] * r2[0]) < TINY;
            text = same ? "infinitely many: the two equations give the same line" : "none: the lines are parallel and never meet";
        }
        out.push(["Solutions", text]);
    }
    if (show.has("images")) out.push(["Columns", `${c1} = ${pair(v.e1)}, ${c2} = ${pair(v.e2)}`]);
    if (show.has("area")) out.push(["Area of the image of the unit square", fmt(Math.abs(v.det))]);
    if (show.has("det")) {
        const d = v.det;
        out.push(["Determinant", `${fmt(d)}: ${Math.abs(d) < TINY ? "the square is flattened" : d > 0 ? "the image keeps the orientation of the square" : "the image is flipped over (the orientation is reversed)"}; area ${fmt(Math.abs(d))}`]);
    }
    if (show.has("lengths")) out.push(["Lengths", `${c1}: ${fmt(len(v.e1))}; ${c2}: ${fmt(len(v.e2))}`]);
    if (show.has("angle")) {
        const text = len(v.e1) < TINY || len(v.e2) < TINY ? "none (a column is 0)" : `${fmt(angleBetween(v.e1, v.e2))}°`;
        out.push([`Angle between ${c1} and ${c2}`, text]);
    }
    if (show.has("shape")) out.push(["The image of the square", shapeOf(v).text]);
    if (show.has("vectors")) {
        for (const w of v.vectors) {
            const img = names.image(w), x = w.label;
            let verdict;
            if (len(w.x) < TINY) verdict = `${x} is 0`;
            else if (Math.abs(w.x[0] * w.y[1] - w.x[1] * w.y[0]) < 1e-9 * Math.max(1, len(w.x) * len(w.y))) {
                const lambda = dot2(w.x, w.y) / dot2(w.x, w.x);
                verdict = near(lambda, 1) ? `${img} = ${x}: it stays where it is`
                    : near(lambda, -1) ? `${img} = −${x}: it is flipped to its negative`
                    : near(lambda, 0) ? `${img} = 0`
                    : `${img} = ${fmt(lambda)}${x}: a multiple of ${x}, on the same line through 0`;
            } else verdict = `${img} is not a multiple of ${x}: it is off the line through ${x}`;
            out.push([`${x} and ${img}`, `${x} = ${pair(w.x)}, ${img} = ${pair(w.y)}. ${verdict}.`]);
        }
    }
    if (show.has("outputs")) {
        for (const w of v.vectors) {
            const img = names.image(w), x = w.label;
            let where = "";
            if (len(w.y) < TINY) where = `: ${x} is sent to 0`;
            else if (v.lines[0] && Math.abs(w.y[0] * v.lines[0].dir[1] - w.y[1] * v.lines[0].dir[0]) < 1e-9 * Math.max(1, len(w.y) * len(v.lines[0].dir))) where = `, on ${v.lines[0].label}`;
            out.push([`${x} and ${img}`, `${x} = ${pair(w.x)}, ${img} = ${pair(w.y)}${where}.`]);
        }
    }
    if (show.has("target") && v.vectors[0] && v.points[0]) {
        const w = v.vectors[0], pt = v.points[0], img = names.image(w);
        const diff = [w.y[0] - pt.at[0], w.y[1] - pt.at[1]];
        out.push([`${img} and ${pt.label}`, `${img} = ${pair(w.y)}; ${pt.label} = ${pair(pt.at)}: ${len(diff) < 1e-9 ? "they are equal" : `not equal yet (${img} − ${pt.label} = ${pair(diff)})`}.`]);
    }
    if (show.has("residual") && v.lines[0]) {
        const d = v.lines[0].dir;
        for (const w of v.vectors) {
            const img = names.image(w), x = w.label, e = [w.x[0] - w.y[0], w.x[1] - w.y[1]];
            out.push([`${x} − ${img}`, len(e) < TINY ? `0: ${x} is on the line, and ${img} = ${x}` : `${pair(e)}, of length ${fmt(len(e))}, at ${fmt(angleBetween(e, d))}° to the line`]);
        }
    }
    if (show.has("orbit")) {
        for (const w of v.vectors) {
            if (!w.orbit) continue;
            const n = w.orbit.length - 1;
            const shown = [0, 1, 2, 3].filter((j) => j < n);
            out.push(["The first steps", `${shown.map((j) => `${w.label}${sub(j)} = ${pair(w.orbit[j])}`).join("; ")}; … ${w.label}${sub(n)} = ${pair(w.orbit[n])}`]);
        }
        // For a matrix whose columns add up to 1: its steady state.
        if (near(v.A[0] + v.A[2], 1) && near(v.A[1] + v.A[3], 1)) {
            const q = [v.A[1], 1 - v.A[0]], total = q[0] + q[1];
            if (Math.abs(total) > TINY) out.push(["Steady state", `${pair([q[0] / total, q[1] / total])}: the vector with entries adding up to 1 that the matrix leaves where it is`]);
        }
    }
    return out;
}

function sliderText(p, value) {
    const deg = p.unit === "°";
    return { show: `${p.label.split(" ")[0]} = ${fmt(value)}${deg ? "°" : ""}`, say: `${p.label} = ${fmt(value)}${deg ? " degrees" : ""}` };
}

// ------------------------------------------------------- the activity

const plainSection = (s) => String(s || "").replace(/\\\(\\R\^n\\\)/g, "Rⁿ").replace(/\\\(\\R\^2\\\)/g, "R²").replace(/\\\(|\\\)/g, "");

// The section "Predict, explore, explain" of "Help me visualize".
export function predictExploreExplain(app, payload = {}) {
    const { el } = app;
    const all = app.content.explore || [];
    const section = el("section", { class: "pee", "aria-labelledby": "pee-title" }, el("h3", { id: "pee-title" }, "Predict, explore, explain"));
    if (!all.length) return null;
    section.append(el("p", { class: "help" }, "Predict first; then change the picture with the sliders and see; then explain what you saw."));
    const sectionName = new Map();
    for (const u of app.index.units) if (u.sec && !sectionName.has(u.sec)) sectionName.set(u.sec, u.section);
    // The activities of the section being read come first.
    const here = all.filter((a) => a.section === app.ctx.sec);
    const ordered = [...here, ...all.filter((a) => a.section !== app.ctx.sec)];
    const sel = el("select", { id: "pee-pick" });
    const groups = new Map();
    for (const a of ordered) {
        if (!groups.has(a.section)) {
            const g = el("optgroup", { label: plainSection(sectionName.get(a.section) || a.section) + (a.section === app.ctx.sec ? " (this section)" : "") });
            groups.set(a.section, g);
            sel.append(g);
        }
        groups.get(a.section).append(el("option", { value: a.id }, plainSection(a.title)));
    }
    sel.value = payload.explore && all.some((a) => a.id === payload.explore) ? payload.explore : ordered[0].id;
    const start = el("button", { type: "button", class: "small" }, "Start");
    const stage = el("div", { class: "pee-stage" });
    section.append(el("div", { class: "field" }, el("label", { for: "pee-pick", class: "field-label" }, "Activity"), sel),
        el("div", { class: "actions" }, start), stage);
    const begin = (focus) => run(app, all.find((a) => a.id === sel.value), stage, focus);
    start.addEventListener("click", () => begin(true));
    sel.addEventListener("change", () => begin(false));
    begin(!!payload.explore);
    return section;
}

async function run(app, act, stage, focus) {
    const { el } = app;
    const name = act.name || "T";
    stage.textContent = "";
    const head = el("h4", { class: "math pee-title", tabindex: "-1" }, act.title);
    const step1 = el("section", { class: "pee-step", "aria-labelledby": `${act.id}-s1` }, el("h5", { id: `${act.id}-s1` }, "1. Predict"));
    const fs = el("fieldset", { class: "question" }, el("legend", { class: "math" }, act.predict));
    // Shuffled each time the activity starts (shuffle.js); the values are
    // the indices in the content, which the rest of the activity uses.
    for (const c of presentChoices(act)) fs.append(el("label", { class: "choice math" }, el("input", { type: "radio", name: `${act.id}-predict`, value: String(c.index) }), " ", c.text));
    const lock = el("button", { type: "button", class: "primary" }, "Lock in my prediction");
    step1.append(fs, el("div", { class: "actions" }, lock));
    stage.append(head, el("p", { class: "math" }, act.setup), step1);
    await app.typeset(stage);
    if (focus) head.focus();

    lock.addEventListener("click", async () => {
        const chosen = fs.querySelector("input:checked");
        if (!chosen) { app.say("Choose a prediction first."); fs.querySelector("input").focus(); return; }
        const guess = Number(chosen.value);
        fs.disabled = true;
        lock.remove();
        step1.append(el("p", { class: "help" }, "Your prediction is locked in. Now look."));
        app.study.recordExplore(act.id, guess === act.answer);
        const step2 = await explore(app, act, name, stage, guess);
        step2.querySelector("h5").focus();
        app.say("Prediction locked in. The picture and its sliders are below.");
    });
}

async function explore(app, act, name, stage, guess) {
    const { el } = app;
    const fns = {
        matrix: act.matrix.map(compile),
        lines: (act.lines || []).map((l) => l.through.map(compile)),
        vectors: (act.vectors || []).map((v) => v.at.map(compile)),
        rhs: (act.rhs || []).map(compile),
        points: (act.points || []).map((pt) => pt.at.map(compile)),
    };
    act.lines = act.lines || []; act.vectors = act.vectors || []; act.points = act.points || [];
    const names = namesOf(act);
    const env = Object.fromEntries(act.params.map((p) => [p.name, p.start]));
    const step = el("section", { class: "pee-step", "aria-labelledby": `${act.id}-s2` }, el("h5", { id: `${act.id}-s2`, tabindex: "-1" }, "2. Explore"));
    step.append(el("p", { class: "math" }, act.explore));
    const sliders = el("div", { class: "pee-sliders" });
    const picture = makePicture(viewBox(act, fns), act);
    const words = el("dl", { class: "pee-readouts" });
    const live = el("p", { class: "sr-only", "aria-live": "polite" });
    const keys = act.picture === "rows"
        ? [el("span", { class: "key row1-key" }, "(1) the first equation"), el("span", { class: "key row2-key" }, "(2) the second"), el("span", { class: "key dot-key" }, "the solution, if there is exactly one")]
        : act.picture === "plain" ? []
        : [el("span", { class: "key square-key" }, "the unit square"), el("span", { class: "key image-key" }, "its image"),
            el("span", { class: "key v1-key" }, names.c1), el("span", { class: "key v2-key" }, names.c2),
            ...(act.grid ? [el("span", { class: "key grid-key" }, `the grid of ${names.c1} and ${names.c2}`)] : [])];
    for (const l of act.lines) keys.push(el("span", { class: `key line-key line-${l.color || "mustard"}` }, l.label || "line"));
    if (act.points.length) keys.push(el("span", { class: "key pt-key" }, act.points.map((pt) => pt.label).join(", ")));
    for (const v of act.vectors) {
        if (v.steps) keys.push(el("span", { class: "key orbit-key" }, `${v.label}${sub(0)}, ${v.label}${sub(1)}, …, ${v.label}${sub(v.steps)}`));
        else keys.push(...(v.hide_input ? [] : [el("span", { class: "key vx-key" }, v.label)]), el("span", { class: "key vy-key" }, names.image(v)));
    }
    if ((act.show || []).includes("residual")) keys.push(el("span", { class: "key residual-key" }, act.vectors.map((v) => `${v.label} − ${names.image(v)}`).join(", ")));
    const legend = el("p", { class: "pee-legend" }, ...keys.flatMap((k) => [k, " "]));
    let moved = false, timer = null;

    const update = (announce) => {
        const v = evaluate(act, fns, env);
        picture.draw(v, names);
        words.textContent = "";
        const lines = readouts(act, v, names);
        for (const [term, text] of lines) words.append(el("dt", {}, term), el("dd", {}, text));
        if (announce) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                const where = act.params.map((p) => sliderText(p, env[p.name]).say).join(", ");
                live.textContent = `${where}. ${lines.map(([t, d]) => `${t}: ${d}`).join(". ")}.`;
            }, 700);
        }
    };
    for (const p of act.params) {
        const id = `${act.id}-${p.name}`;
        const out = el("span", { class: "pee-value", "aria-hidden": "true" });
        const input = el("input", { type: "range", id, min: String(p.min), max: String(p.max), step: String(p.step), value: String(p.start) });
        const show = () => {
            const t = sliderText(p, env[p.name]);
            out.textContent = t.show;
            input.setAttribute("aria-valuetext", t.say);
        };
        input.addEventListener("input", () => {
            env[p.name] = Number(input.value);
            moved = true;
            show();
            update(true);
        });
        show();
        sliders.append(el("div", { class: "pee-slider" }, el("label", { for: id }, p.label.split(" (")[0], p.label.includes(" (") ? el("span", { class: "help" }, ` (${p.label.split(" (")[1]}`) : null), input, out));
    }
    const ready = el("button", { type: "button", class: "primary" }, "Explain what I saw");
    step.append(sliders, el("figure", { class: "pee-figure" }, picture.svg, el("figcaption", {}, legend)),
        el("h6", { class: "readouts-title" }, "What the picture shows, in words"), words, live,
        el("p", { class: "help" }, "Move at least one slider, then explain what you saw."), el("div", { class: "actions" }, ready));
    update(false);
    stage.append(step);
    await app.typeset(step);
    ready.addEventListener("click", async () => {
        if (!moved) { app.say("Move a slider first, and watch what changes."); step.querySelector("input[type=range]").focus(); return; }
        ready.remove();
        const s3 = await explain(app, act, stage, guess);
        s3.querySelector("h5").focus();
    });
    return step;
}

async function explain(app, act, stage, guess) {
    const { el } = app;
    const step = el("section", { class: "pee-step", "aria-labelledby": `${act.id}-s3` }, el("h5", { id: `${act.id}-s3`, tabindex: "-1" }, "3. Explain"));
    const matched = guess === act.answer;
    step.append(
        el("p", { class: `verdict ${matched ? "good" : "note"} math` }, matched ? "✓ Your prediction matches what the picture shows." : "Your prediction does not match what the picture shows. That is what the picture is for:"),
        el("p", { class: "math" }, el("strong", {}, "You predicted: "), act.choices[guess]),
        el("p", { class: "math" }, act.feedback[guess]));
    if (!matched) step.append(el("p", { class: "math" }, el("strong", {}, "What happens: "), act.choices[act.answer]));
    const own = el("textarea", { id: `${act.id}-own`, rows: "3", autocomplete: "off", "aria-describedby": `${act.id}-own-help` });
    const reveal = el("button", { type: "button", class: "primary" }, "Compare with the explanation");
    step.append(el("div", { class: "field" },
        el("label", { for: own.id, class: "field-label" }, "Why does it happen? In your own words (optional)"),
        el("p", { id: `${act.id}-own-help`, class: "help" }, "What you write stays on this page: it is not saved or sent anywhere."), own),
        el("div", { class: "actions" }, reveal));
    stage.append(step);
    await app.typeset(step);
    reveal.addEventListener("click", async () => {
        reveal.remove();
        const box = el("div", { class: "pee-explanation", tabindex: "-1" }, el("h6", {}, "The explanation"), el("p", { class: "math" }, act.explain),
            el("p", { class: "ref-title" }, "In the notes:"), app.refLinks(act.refs));
        step.append(box);
        const q = followUp(app, act);
        step.append(q);
        const again = el("button", { type: "button", class: "small" }, "Do this activity again");
        again.addEventListener("click", () => run(app, act, stage, true));
        step.append(el("div", { class: "actions" }, again));
        await app.typeset(step);
        box.focus();
        app.say("The explanation and a follow-up question are below.");
    });
    return step;
}

// The follow-up question, answered like the concept questions: the first
// attempt counts in My study, under the activity's topic.
function followUp(app, act) {
    const { el } = app;
    const f = act.followup;
    const q = { id: `${act.id}:followup`, topic: act.topic, level: 2 };
    const box = el("div", { class: "question-box pee-followup" }, el("h6", {}, "A follow-up question"));
    const fs = el("fieldset", { class: "question" }, el("legend", { class: "math" }, f.question));
    for (const c of presentChoices(f)) fs.append(el("label", { class: "choice math" }, el("input", { type: "radio", name: `${act.id}-follow`, value: String(c.index) }), " ", c.text));
    const check = el("button", { type: "button", class: "primary" }, "Check");
    const feedback = el("div", { class: "feedback", "aria-live": "polite" });
    box.append(fs, el("div", { class: "actions" }, check), feedback);
    let first = true, missed = false, corrected = false, revealed = false;
    check.addEventListener("click", async () => {
        const chosen = fs.querySelector("input:checked");
        if (!chosen) { app.say("Choose an answer first."); return; }
        const i = Number(chosen.value), right = i === f.answer;
        if (first) {
            app.study.recordQuiz(q, right);
            first = false;
            missed = !right;
        } else if (right && missed && !corrected && !revealed) {
            app.study.recordCorrection(q);
            corrected = true;
        }
        feedback.textContent = "";
        feedback.append(el("p", { class: `verdict ${right ? "good" : "bad"}` }, right ? "✓ Right." : "✗ Not this one."), el("p", { class: "math" }, f.feedback[i]));
        if (!right) {
            feedback.append(el("p", { class: "ref-title" }, "Review first:"), app.refLinks(f.review));
            const reveal = el("button", { type: "button", class: "small" }, "Show the right answer");
            reveal.addEventListener("click", async () => {
                revealed = true;
                app.study.recordReveal(q);
                fs.querySelector(`input[value="${f.answer}"]`).closest("label").classList.add("correct");
                feedback.append(el("p", { class: "math" }, f.feedback[f.answer]));
                reveal.remove();
                await app.typeset(feedback);
            });
            feedback.append(el("div", { class: "actions" }, reveal));
        }
        if (corrected && right) feedback.prepend(el("p", { class: "help" }, "Recorded in My study as corrected: right on a later attempt."));
        await app.typeset(feedback);
        app.say(right ? "Right." : "Not this one. See the feedback below.");
    });
    return box;
}
