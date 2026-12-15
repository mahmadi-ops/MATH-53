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
import { untex, verdictParts } from "./core.js";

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
        const name = spec.label || "\\(\\vec{x}\\)";
        return { x, y: apply(A, x), tex: inner(name), image: spec.image || "", orbit: spec.steps ? orbit : null, hideInput: !!spec.hide_input };
    });
    return {
        A,
        e1: [A[0], A[2]],
        e2: [A[1], A[3]],
        det: A[0] * A[3] - A[1] * A[2],
        b: fns.rhs.length ? fns.rhs.map((f) => f(env)) : null,
        lines: fns.lines.map(([fx, fy], k) => ({ dir: [fx(env), fy(env)], part: namePart((act.lines[k] || {}).label || ""), color: (act.lines[k] || {}).color || "mustard" })),
        points: fns.points.map(([fx, fy], k) => ({ at: [fx(env), fy(env)], part: namePart((act.points[k] || {}).label || ""), tex: inner((act.points[k] || {}).label || "") })),
        vectors,
    };
}

// ---------------------------------------------- mathematics in the words
//
// The names of an activity (its columns, vectors, lines and points, and the
// labels of its sliders) are written in the content file as everything else
// is: text, with mathematics in \( \).  The words beside the picture change
// with every move of a slider, so they are not typeset each time.  A line of
// them is a list of parts: text (the numbers too: they are set in the same
// typeface as the formulas) and names in TeX, such as T(e₁) or b∥.  Every
// name an activity can show is typeset once, when its picture opens, and
// copies of it go into the lines.  Inside the picture, and for screen
// readers, the names are plain text (untex).

const M = (tex) => ({ tex });
// The TeX of a name: what is between \( and \), or \text{...} for a word.
function inner(name) {
    const m = /^\\\(([\s\S]*)\\\)$/.exec(String(name || "").trim());
    return m && !m[1].includes("\\(") ? m[1].trim() : `\\text{${untex(name)}}`;
}
// A name as a part of a line: a formula, or the text as it is.
const namePart = (name) => (/^\\\([\s\S]*\\\)$/.test(String(name || "").trim()) && !String(name).trim().slice(2).includes("\\(") ? M(inner(name)) : String(name || ""));
// A line as plain text (the live region, and the tests).
const plainOf = (parts) => parts.map((p) => (typeof p === "string" ? p : p.matrix ? `[${p.matrix[0]}  ${p.matrix[1]};  ${p.matrix[2]}  ${p.matrix[3]}]` : untex(`\\(${p.tex}\\)`))).join("");
// t`${M("x")} = ${pair(v)}`: a line from text, numbers, names and other lines.
function t(strings, ...values) {
    const out = [];
    strings.forEach((text, i) => {
        if (text) out.push(text);
        const v = values[i];
        if (Array.isArray(v)) out.push(...v);
        else if (v !== undefined && v !== null && v !== "") out.push(typeof v === "object" ? v : String(v));
    });
    return out;
}

// The names in the picture and the words: the transformation's letter, the
// columns (T(e₁), or names of their own such as u and v), and the image of
// a vector (T(x), or a name of its own such as su + tv).  In TeX.
function namesOf(act) {
    const name = act.name || "T";
    const [c1, c2] = act.columns ? act.columns.map(inner) : [`${name}(\\vec{e}_1)`, `${name}(\\vec{e}_2)`];
    const texOf = (w) => (w.tex !== undefined ? w.tex : inner(w.label || "\\(\\vec{x}\\)"));
    const image = (w) => (w.image ? inner(w.image) : `${name}(${texOf(w)})`);
    return { name, c1, c2, image, texOf };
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
export function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text !== undefined) node.textContent = text;
    return node;
}

// A drawing with typeset names over it, shared by the pictures of the
// activities (makePicture) and the pictures of an accepted construction
// (figures.js).  A formula cannot be typeset inside the text of an SVG, so
// each name is a label in HTML over the drawing, placed in fractions of its
// width and height: it stays in its place at every size of the picture.
//   node           the box to put in the page: the drawing and its labels
//   begin(math)    before drawing: forget the labels; math(tex) gives the
//                  typeset copy of a name (nameCache below)
//   reserve(box)   a place [left, top, right, bottom] no label may cover
//   label(...)     a name near a point (see below)
export function makeCanvas(W, H, svg) {
    let placed = [];   // the boxes of the labels drawn so far
    const names = document.createElement("div");
    names.className = "pee-labels";
    names.setAttribute("aria-hidden", "true");
    const node = document.createElement("div");
    node.className = "pee-canvas";
    node.style.setProperty("--ratio", (W / H).toFixed(4));
    node.append(svg, names);
    let unit = 1;              // CSS pixels in one unit of the drawing (read when it is drawn)
    let math = null;           // gives the typeset copy of a name (set when it is drawn)

    // A label near (bx, by): beyond it in the direction (ux, uy), to one
    // side (+1 the clockwise side, -1 the other); if that lands on a label
    // already drawn, the other side, or further out.  The name is text, or
    // { tex } for a formula.  The label has the size of the words, whatever
    // the size of the picture, so its box is measured in pixels.
    // `gap`: how far to the side of the direction, in units of the drawing.
    const label = (cls, name, bx, by, ux, uy, side, gap = 12) => {
        const plain = typeof name === "string" ? name : untex(`\\(${name.tex}\\)`);
        // (a typeset name has been measured; text is about 7.8px a letter)
        const measured = typeof name !== "string" && math && math.width ? math.width(name.tex) : 0;
        const w = ((measured || plain.length * 7.8) + 6) / unit, up = 18 / unit, down = 5 / unit;
        const spot = (sd, out, off = gap) => {
            const dx = ux * out - uy * sd * off, dy = uy * out + ux * sd * off;
            const tx = Math.max(16, Math.min(W - 16, bx + dx)), ty = Math.max(up + 2, Math.min(H - 6, by + dy + 4));
            const anchor = dx > 4 ? "start" : dx < -4 ? "end" : "middle";
            let left = anchor === "start" ? tx : anchor === "end" ? tx - w : tx - w / 2;
            left = Math.max(2, Math.min(W - w - 2, left));     // the whole label inside the picture
            return { ty, box: [left, ty - up, left + w, ty + down] };
        };
        // How much of a box lies on what is already there.
        const covered = (b) => placed.reduce((sum, p) => sum + Math.max(0, Math.min(b[2], p[2]) - Math.max(b[0], p[0])) * Math.max(0, Math.min(b[3], p[3]) - Math.max(b[1], p[1])), 0);
        const other = -side || 1;
        const tries = [spot(side, 8), spot(other, 8), spot(side, 26), spot(other, 26), spot(side, 44), spot(other, 44), spot(side, 8, gap + 18), spot(other, 8, gap + 18)];
        // The first place that is free; if none is, the one that covers least.
        let at = tries[0], least = covered(at.box);
        for (const place of tries) {
            if (!least) break;
            const c = covered(place.box);
            if (c < least) { at = place; least = c; }
        }
        placed.push(at.box);
        const tag = document.createElement("span");
        tag.className = `pee-label on-${cls}`;
        // (its middle, and the line it is written on)
        tag.style.left = `${(((at.box[0] + at.box[2]) / 2 / W) * 100).toFixed(2)}%`;
        tag.style.top = `${((at.box[3] / H) * 100).toFixed(2)}%`;
        tag.dataset.plain = plain;
        tag.append(typeof name === "string" || !math ? plain : math(name.tex));
        names.append(tag);
    };
    return {
        node, svg, label,
        reserve(box) { placed.push(box); },
        begin(typeset) {
            names.textContent = "";
            placed = [];
            math = typeset || null;
            unit = (node.clientWidth || W) / W;
        },
    };
}

// Names typeset once, and copies of them.  The words and the labels of a
// picture change with every move of a slider, so they are not sent to
// MathJax each time: every name is typeset once, out of sight (`holder`,
// to be put in the page and typeset), and math(tex) gives a copy, a picture
// of the formula with its name in plain text for screen readers.  A name
// that was not listed shows in plain text, is typeset, and `late` is called
// to draw again.
export function nameCache(app, late = () => {}) {
    const { el } = app;
    const tex = (formula) => `\\(${formula}\\)`;
    const holder = el("span", { class: "pee-names", "aria-hidden": "true" });
    const made = new Map();   // TeX -> its typeset element in the holder
    const add = (formula) => {
        if (made.has(formula)) return made.get(formula);
        const item = el("span", {}, tex(formula));
        holder.append(item);
        made.set(formula, item);
        return item;
    };
    let waiting = false;
    const math = (formula) => {
        const plain = untex(tex(formula));
        const done = (made.get(formula) || add(formula)).querySelector("mjx-container");
        const node = el("span", { class: "pee-math", role: "img", "aria-label": plain });
        if (done) {
            const copy = done.cloneNode(true);
            copy.removeAttribute("tabindex");
            copy.removeAttribute("role");
            copy.removeAttribute("aria-label");
            copy.setAttribute("aria-hidden", "true");
            node.append(copy);
        } else {
            // A name nobody listed: its plain form now, typeset in a moment.
            node.textContent = plain;
            if (!waiting) {
                waiting = true;
                app.typeset(holder).then(() => { waiting = false; late(); });
            }
        }
        return node;
    };
    // The width of a name in a picture, in pixels (0 until it is typeset).
    const widths = new Map();
    math.width = (formula) => {
        if (!widths.has(formula)) {
            const item = made.get(formula);
            const done = item && item.querySelector("mjx-container");
            if (!done) return 0;
            widths.set(formula, done.getBoundingClientRect().width * 0.95);     // (labels are set a little smaller)
        }
        return widths.get(formula);
    };
    return { holder, add, math };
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
    svg.append(grid, axes, ...(square ? [skew, squareShape] : []), lines, ...(square ? [image] : []), extra, arrows);
    // The drawing and, over it, the typeset names (makeCanvas).
    const canvas = makeCanvas(W, H, svg);
    const { node, label } = canvas;
    const arrow = (from, to, cls, text, side = 0) => {
        const g = svgEl("g", { class: cls });
        const [ax, ay, bx, by] = [X(from[0]), Y(from[1]), X(to[0]), Y(to[1])];
        const L = Math.hypot(bx - ax, by - ay);
        canvas.reserve([bx - 7, by - 7, bx + 7, by + 7]);   // the tip: no label on it
        arrows.append(g);
        if (L < 1) {
            g.append(svgEl("circle", { cx: bx, cy: by, r: 3.5 }));
        } else {
            const ux = (bx - ax) / L, uy = (by - ay) / L, h = Math.min(10, L / 2);
            g.append(svgEl("line", { x1: ax, y1: ay, x2: bx - ux * h * 0.8, y2: by - uy * h * 0.8 }));
            g.append(svgEl("polygon", { class: "head", points: `${bx},${by} ${bx - ux * h - uy * h * 0.45},${by - uy * h + ux * h * 0.45} ${bx - ux * h + uy * h * 0.45},${by - uy * h - ux * h * 0.45}` }));
        }
        // The label is placed once every arrow is drawn (see draw).
        return () => text && label(cls, text, bx, by, L < 1 ? 0.7 : (bx - ax) / L, L < 1 ? -0.7 : (by - ay) / L, side);
    };
    const dot = (at, cls, text) => {
        const g = svgEl("g", { class: cls });
        const [bx, by] = [X(at[0]), Y(at[1])];
        g.append(svgEl("circle", { cx: bx, cy: by, r: 4.5 }));
        canvas.reserve([bx - 6, by - 6, bx + 6, by + 6]);
        extra.append(g);
        return () => text && label(cls, text, bx, by, 0.7, -0.7, 1);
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
        node,
        // names: of the activity (namesOf); typeset(tex): the typeset copy of a name.
        draw(v, of, typeset) {
            const [e1, e2] = [v.e1, v.e2];
            lines.textContent = "";
            extra.textContent = "";
            arrows.textContent = "";
            canvas.begin(typeset);
            const later = [];
            if (rows) {
                const [a1, b1, a2, b2] = v.A;
                const ends = [rowLine(a1, b1, v.b[0], "row1"), rowLine(a2, b2, v.b[1], "row2")];
                // Name each line near the left or right edge of the view.
                ends.forEach((e, k) => {
                    if (!e) return;
                    const inside = e.map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]);
                    const [px, py] = inside[k === 0 ? 1 : 0];
                    later.push(() => label(`row${k + 1}`, `(${k + 1})`, X(px), Y(py), k === 0 ? -0.7 : 0.7, k === 0 ? 0.3 : -0.3, k === 0 ? -1 : 1));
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
                if (square) later.push(arrow([0, 0], e1, "v1", M(of.c1), s1), arrow([0, 0], e2, "v2", M(of.c2), -s1));
            }
            for (const pt of v.points) later.push(dot(pt.at, "pt", pt.part));
            for (const w of v.vectors) {
                if (w.orbit) {
                    const path = svgEl("polyline", { class: "orbit", points: w.orbit.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ") });
                    extra.append(path);
                    w.orbit.forEach((q, j) => {
                        const g = svgEl("g", { class: "orbit-dot" });
                        g.append(svgEl("circle", { cx: X(q[0]), cy: Y(q[1]), r: j === 0 || j === w.orbit.length - 1 ? 4.5 : 3 }));
                        extra.append(g);
                        if (j === 0 || j === w.orbit.length - 1) {
                            canvas.reserve([X(q[0]) - 5, Y(q[1]) - 5, X(q[0]) + 5, Y(q[1]) + 5]);
                            later.push(() => label("orbit-dot", M(`${w.tex}_{${j}}`), X(q[0]), Y(q[1]), j === 0 ? -0.7 : 0.7, j === 0 ? 0.7 : -0.7, 1));
                        }
                    });
                    continue;
                }
                const away = (u, z) => (u[0] * z[1] - u[1] * z[0] >= 0 ? 1 : -1);
                const sx = away(w.x, w.y);
                if (!w.hideInput) later.push(arrow([0, 0], w.x, "vx", M(w.tex), sx));
                later.push(arrow([0, 0], w.y, "vy", M(of.image(w)), w.hideInput ? 1 : -sx));
            }
            later.forEach((place) => place());
        },
    };
}

// ------------------------------------------------------- in words

function shapeOf(v) {
    if (Math.abs(v.det) > TINY) return { kind: "parallelogram", text: ["a parallelogram that is not flat: the columns have two pivots, so the transformation is one-to-one and onto"] };
    if (v.A.some((a) => Math.abs(a) > TINY)) return { kind: "segment", text: ["flattened onto a segment: the columns lie on one line, one pivot, so the transformation is neither one-to-one nor onto"] };
    return { kind: "point", text: t`the single point ${M("\\vec{0}")}: every input goes to ${M("\\vec{0}")}` };
}

const dot2 = (u, w) => u[0] * w[0] + u[1] * w[1];
const angleBetween = (u, w) => (Math.acos(Math.max(-1, Math.min(1, dot2(u, w) / (len(u) * len(w))))) * 180) / Math.PI;

// The readouts an activity asks for, as [term, description] pairs of lines
// (lists of parts: see above).
function readouts(act, v, names) {
    const out = [];
    const show = new Set(act.show || []);
    const c1 = M(names.c1), c2 = M(names.c2), zero = M("\\vec{0}");
    if (show.has("matrix")) out.push([["The matrix"], [{ matrix: v.A.map(fmt) }]]);
    if (show.has("solutions") && v.b) {
        const [a1, b1, a2, b2] = v.A;
        const eq = (a, b, c) => {
            const second = fmt(b);
            return t`${fmt(a)}${M("x")} ${second.startsWith("−") ? "−" : "+"} ${second.replace("−", "")}${M("y")} = ${fmt(c)}`;
        };
        out.push([["The equations"], t`(1) ${eq(a1, b1, v.b[0])}; (2) ${eq(a2, b2, v.b[1])}`]);
        let text;
        if (Math.abs(v.det) > TINY) {
            text = t`exactly one: ${M("(x, y)")} = ${pair([(v.b[0] * b2 - b1 * v.b[1]) / v.det, (a1 * v.b[1] - v.b[0] * a2) / v.det])}, where the two lines cross`;
        } else {
            // Parallel lines: the same line exactly when the augmented rows are proportional.
            const r1 = [a1, b1, v.b[0]], r2 = [a2, b2, v.b[1]];
            const same = Math.abs(r1[0] * r2[2] - r1[2] * r2[0]) < TINY && Math.abs(r1[1] * r2[2] - r1[2] * r2[1]) < TINY && Math.abs(r1[0] * r2[1] - r1[1] * r2[0]) < TINY;
            text = [same ? "infinitely many: the two equations give the same line" : "none: the lines are parallel and never meet"];
        }
        out.push([["Solutions"], text]);
    }
    if (show.has("images")) out.push([["Columns"], t`${c1} = ${pair(v.e1)}, ${c2} = ${pair(v.e2)}`]);
    if (show.has("area")) out.push([["Area of the image of the unit square"], [fmt(Math.abs(v.det))]]);
    if (show.has("det")) {
        const d = v.det;
        out.push([["Determinant"], [`${fmt(d)}: ${Math.abs(d) < TINY ? "the square is flattened" : d > 0 ? "the image keeps the orientation of the square" : "the image is flipped over (the orientation is reversed)"}; area ${fmt(Math.abs(d))}`]]);
    }
    if (show.has("lengths")) out.push([["Lengths"], t`${c1}: ${fmt(len(v.e1))}; ${c2}: ${fmt(len(v.e2))}`]);
    if (show.has("angle")) {
        const text = len(v.e1) < TINY || len(v.e2) < TINY ? t`none (a column is ${zero})` : [`${fmt(angleBetween(v.e1, v.e2))}°`];
        out.push([t`Angle between ${c1} and ${c2}`, text]);
    }
    if (show.has("shape")) out.push([["The image of the square"], shapeOf(v).text]);
    if (show.has("vectors")) {
        for (const w of v.vectors) {
            const img = names.image(w), x = w.tex, IMG = M(img), X = M(x);
            let verdict;
            if (len(w.x) < TINY) verdict = t`${X} is ${zero}`;
            else if (Math.abs(w.x[0] * w.y[1] - w.x[1] * w.y[0]) < 1e-9 * Math.max(1, len(w.x) * len(w.y))) {
                const lambda = dot2(w.x, w.y) / dot2(w.x, w.x);
                verdict = near(lambda, 1) ? t`${M(`${img} = ${x}`)}: it stays where it is`
                    : near(lambda, -1) ? t`${M(`${img} = -${x}`)}: it is flipped to its negative`
                    : near(lambda, 0) ? t`${M(`${img} = \\vec{0}`)}`
                    : t`${IMG} = ${fmt(lambda)}${X}: a multiple of ${X}, on the same line through ${zero}`;
            } else verdict = t`${IMG} is not a multiple of ${X}: it is off the line through ${X}`;
            out.push([t`${X} and ${IMG}`, t`${X} = ${pair(w.x)}, ${IMG} = ${pair(w.y)}. ${verdict}.`]);
        }
    }
    if (show.has("outputs")) {
        for (const w of v.vectors) {
            const IMG = M(names.image(w)), X = M(w.tex);
            let where = [];
            if (len(w.y) < TINY) where = t`: ${X} is sent to ${zero}`;
            else if (v.lines[0] && Math.abs(w.y[0] * v.lines[0].dir[1] - w.y[1] * v.lines[0].dir[0]) < 1e-9 * Math.max(1, len(w.y) * len(v.lines[0].dir))) where = t`, on ${v.lines[0].part}`;
            out.push([t`${X} and ${IMG}`, t`${X} = ${pair(w.x)}, ${IMG} = ${pair(w.y)}${where}.`]);
        }
    }
    if (show.has("target") && v.vectors[0] && v.points[0]) {
        const w = v.vectors[0], pt = v.points[0], img = names.image(w), IMG = M(img), PT = M(pt.tex);
        const diff = [w.y[0] - pt.at[0], w.y[1] - pt.at[1]];
        out.push([t`${IMG} and ${PT}`, t`${IMG} = ${pair(w.y)}; ${PT} = ${pair(pt.at)}: ${len(diff) < 1e-9 ? "they are equal" : t`not equal yet (${M(`${img} - ${pt.tex}`)} = ${pair(diff)})`}.`]);
    }
    if (show.has("residual") && v.lines[0]) {
        const d = v.lines[0].dir;
        for (const w of v.vectors) {
            const img = names.image(w), x = w.tex, e = [w.x[0] - w.y[0], w.x[1] - w.y[1]];
            out.push([[M(`${x} - ${img}`)], len(e) < TINY ? t`${zero}: ${M(x)} is on the line, and ${M(`${img} = ${x}`)}` : [`${pair(e)}, of length ${fmt(len(e))}, at ${fmt(angleBetween(e, d))}° to the line`]]);
        }
    }
    if (show.has("orbit")) {
        for (const w of v.vectors) {
            if (!w.orbit) continue;
            const n = w.orbit.length - 1;
            const shown = [0, 1, 2, 3].filter((j) => j < n);
            out.push([["The first steps"], t`${shown.flatMap((j) => t`${M(`${w.tex}_{${j}}`)} = ${pair(w.orbit[j])}; `)}… ${M(`${w.tex}_{${n}}`)} = ${pair(w.orbit[n])}`]);
        }
        // For a matrix whose columns add up to 1: its steady state.
        if (near(v.A[0] + v.A[2], 1) && near(v.A[1] + v.A[3], 1)) {
            const q = [v.A[1], 1 - v.A[0]], total = q[0] + q[1];
            if (Math.abs(total) > TINY) out.push([["Steady state"], [`${pair([q[0] / total, q[1] / total])}: the vector with entries adding up to 1 that the matrix leaves where it is`]]);
        }
    }
    return out;
}

// Every name the words of an activity can use, in TeX: typeset once, before
// the first line is written.
function namesUsed(act, names) {
    const used = new Set([names.c1, names.c2, "\\vec{0}", "x", "y", "(x, y)"]);
    for (const spec of act.vectors || []) {
        const x = names.texOf(spec), img = names.image(spec);
        for (const tex of [x, img, `${img} = ${x}`, `${img} = -${x}`, `${img} = \\vec{0}`, `${x} - ${img}`]) used.add(tex);
        for (let j = 0; j <= (spec.steps || 0); j++) used.add(`${x}_{${j}}`);
        for (const pt of act.points || []) used.add(`${img} - ${inner(pt.label)}`);
    }
    for (const item of [...(act.lines || []), ...(act.points || [])]) {
        const part = namePart(item.label || "");
        used.add(typeof part === "string" ? inner(item.label || "") : part.tex);
    }
    for (const p of act.params || []) {
        const part = namePart(p.label.split(" (")[0]);
        if (typeof part !== "string") used.add(part.tex);
    }
    used.delete("\\text{}");
    return [...used];
}

// A slider's value beside it (a line: its symbol, then the number), and as
// it is said.
function sliderText(p, value) {
    const deg = p.unit === "°";
    return { show: [namePart(p.label.split(" (")[0]), ` = ${fmt(value)}${deg ? "°" : ""}`], say: `${untex(p.label)} = ${fmt(value)}${deg ? " degrees" : ""}` };
}

// Cases to find (December 14, 2026, after the live review: the first
// activity could be explained after one move of one slider, without the
// parallel or the coincident lines ever shown).  An activity may list the
// cases its explanation rests on, each a label and formulas in the sliders
// (and det, the determinant of the matrix) that must be zero, nonzero,
// positive or negative.  The picture ticks a case off once it has shown it;
// with cases_any_order, the ticks fill the list in the order found (cases
// that differ only by where they are, as two lines to find).  Exploring
// stays free: the explanation can be read with a case not found, and then
// says which.
const CASE_TESTS = {
    zero: (x) => Math.abs(x) < TINY,
    nonzero: (x) => Math.abs(x) >= TINY,
    positive: (x) => x >= TINY,
    negative: (x) => x <= -TINY,
};
// The two notes about cases not found: before the explanation (a warning,
// with the explanation one click away) and in it (what the picture has not
// shown).  Both follow the cases as they are found (December 14, 2026, after
// the live retest: the warning stayed after every case had been found).
export const stillToFind = (missing) => `Still to find in the picture: ${missing.join("; ")}. Find ${missing.length === 1 ? "it" : "them"} with the sliders, or go on to the explanation now.`;
export const notShownYet = (missing) => `The picture has not shown you yet: ${missing.join("; ")}. The explanation below covers ${missing.length === 1 ? "it" : "them"}, and the sliders above still work.`;

export function casesOf(act) {
    return (act.cases || []).map((c) => {
        const tests = Object.entries(CASE_TESTS).flatMap(([k, test]) => (c[k] || []).map((f) => {
            const g = compile(f);
            return (env) => test(g(env));
        }));
        return { label: c.label, holds: (env) => tests.every((t) => t(env)) };
    });
}

// The formulas of an activity, ready to be evaluated.
function formulasOf(act) {
    act.lines = act.lines || []; act.vectors = act.vectors || []; act.points = act.points || [];
    return {
        matrix: act.matrix.map(compile),
        lines: act.lines.map((l) => l.through.map(compile)),
        vectors: act.vectors.map((v) => v.at.map(compile)),
        rhs: (act.rhs || []).map(compile),
        points: act.points.map((pt) => pt.at.map(compile)),
    };
}

// For the tests (engine-test.js, content-test.py): the words of an activity
// at settings of its sliders spread over their ranges.  `unknown` lists the
// names used in the words or in the picture that are not among those typeset
// when the picture opens (there should be none: such a name would show in
// plain text for a moment); `raw` lists plain twins that still have TeX in
// them; `first` has the lines at the starting values, as plain text.
export function wordsOf(act) {
    const fns = formulasOf(act);
    const names = namesOf(act);
    const known = new Set(namesUsed(act, names));
    const lists = act.params.map((p) => {
        const all = sliderValues(p);
        return [...new Set([all[0], all[Math.floor(all.length / 3)], p.start, all[Math.floor((2 * all.length) / 3)], all[all.length - 1]])];
    });
    const out = { states: 0, names: [...known], unknown: new Set(), raw: new Set(), first: null, sliders: null };
    const walk = (k, env) => {
        if (k < act.params.length) {
            for (const value of lists[k]) walk(k + 1, Object.assign({}, env, { [act.params[k].name]: value }));
            return;
        }
        out.states += 1;
        const v = evaluate(act, fns, env);
        const lines = readouts(act, v, names);
        const sliders = act.params.map((p) => sliderText(p, env[p.name]));
        // the names of the labels in the picture
        const drawn = [];
        if (act.picture !== "rows" && act.picture !== "plain") drawn.push(M(names.c1), M(names.c2));
        for (const pt of v.points) drawn.push(pt.part);
        for (const w of v.vectors) {
            if (w.orbit) drawn.push(M(`${w.tex}_{0}`), M(`${w.tex}_{${w.orbit.length - 1}}`));
            else drawn.push(...(w.hideInput ? [] : [M(w.tex)]), M(names.image(w)));
        }
        const parts = [...lines.flatMap(([term, text]) => [...term, ...text]), ...sliders.flatMap((x) => x.show), ...drawn];
        for (const part of parts) if (typeof part === "object" && part.tex !== undefined && !known.has(part.tex)) out.unknown.add(part.tex);
        const plain = [...lines.map(([term, text]) => `${plainOf(term)}: ${plainOf(text)}`), ...sliders.map((x) => `${plainOf(x.show)} | ${x.say}`), ...drawn.map((d) => plainOf([d]))];
        for (const line of plain) if (/[\\{}]|undefined|NaN/.test(line)) out.raw.add(line);
        if (act.params.every((p) => env[p.name] === p.start)) {
            out.first = lines.map(([term, text]) => [plainOf(term), plainOf(text)]);
            out.sliders = sliders.map((x) => [plainOf(x.show), x.say]);
        }
    };
    walk(0, {});
    return Object.assign(out, { unknown: [...out.unknown], raw: [...out.raw] });
}

// ------------------------------------------------------- the activity

const plainSection = (text) => untex(text);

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
    for (const c of presentChoices(act)) fs.append(el("label", { class: "choice math" }, el("input", { type: "radio", name: `${act.id}-predict`, value: String(c.index) }), el("span", { class: "choice-text" }, c.text)));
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
    const fns = formulasOf(act);
    const names = namesOf(act);
    const env = Object.fromEntries(act.params.map((p) => [p.name, p.start]));
    const step = el("section", { class: "pee-step", "aria-labelledby": `${act.id}-s2` }, el("h5", { id: `${act.id}-s2`, tabindex: "-1" }, "2. Explore"));
    step.append(el("p", { class: "math" }, act.explore));
    const sliders = el("div", { class: "pee-sliders" });
    const picture = makePicture(viewBox(act, fns), act);
    // (no-math: MathJax leaves these alone; their formulas are copies of names typeset once, below)
    const words = el("dl", { class: "pee-readouts no-math" });
    const live = el("p", { class: "sr-only", "aria-live": "polite" });
    const tex = (formula) => `\\(${formula}\\)`;
    const keys = act.picture === "rows"
        ? [el("span", { class: "key row1-key" }, "(1) the first equation"), el("span", { class: "key row2-key" }, "(2) the second"), el("span", { class: "key dot-key" }, "the solution, if there is exactly one")]
        : act.picture === "plain" ? []
        : [el("span", { class: "key square-key" }, "the unit square"), el("span", { class: "key image-key" }, "its image"),
            el("span", { class: "key v1-key" }, tex(names.c1)), el("span", { class: "key v2-key" }, tex(names.c2)),
            ...(act.grid ? [el("span", { class: "key grid-key" }, `the grid of ${tex(names.c1)} and ${tex(names.c2)}`)] : [])];
    for (const l of act.lines) keys.push(el("span", { class: `key line-key line-${l.color || "mustard"}` }, l.label || "line"));
    if (act.points.length) keys.push(el("span", { class: "key pt-key" }, act.points.map((pt) => pt.label).join(", ")));
    for (const v of act.vectors) {
        const x = names.texOf(v);
        if (v.steps) keys.push(el("span", { class: "key orbit-key" }, tex(`${x}_0, ${x}_1, \\ldots, ${x}_{${v.steps}}`)));
        else keys.push(...(v.hide_input ? [] : [el("span", { class: "key vx-key" }, tex(x))]), el("span", { class: "key vy-key" }, tex(names.image(v))));
    }
    if ((act.show || []).includes("residual")) keys.push(el("span", { class: "key residual-key" }, act.vectors.map((v) => tex(`${names.texOf(v)} - ${names.image(v)}`)).join(", ")));
    const legend = el("p", { class: "pee-legend math names" }, ...keys.flatMap((k) => [k, " "]));
    let moved = false, timer = null;

    // The cases to find, if the activity lists them.
    const cases = casesOf(act);
    const found = new Set();
    const shownCases = () => (act.cases_any_order ? [...Array(found.size).keys()] : [...found]);
    const caseItems = cases.map((c) => el("li", {}, el("span", { class: "case-mark", "aria-hidden": "true" }, "○"), " ",
        el("span", { class: "math" }, c.label), el("span", { class: "sr-only case-state" }, ": not found yet")));
    const caseLive = el("p", { class: "sr-only", "aria-live": "polite" });
    const markCases = (v, announce) => {
        if (!cases.length) return;
        const before = new Set(shownCases());
        const here = { ...env, det: v.det };
        cases.forEach((c, i) => { if (!found.has(i) && c.holds(here)) found.add(i); });
        const now = shownCases();
        caseItems.forEach((li, i) => {
            const on = now.includes(i);
            li.classList.toggle("found", on);
            li.querySelector(".case-mark").textContent = on ? "✓" : "○";
            li.querySelector(".case-state").textContent = on ? ": found" : ": not found yet";
        });
        const fresh = now.filter((i) => !before.has(i));
        if (announce && fresh.length) caseLive.textContent = `Found: ${fresh.map((i) => untex(cases[i].label)).join("; ")}.${now.length === cases.length ? " Every case is found." : ""}`;
        if (fresh.length) followNotes();
    };
    // The cases not found yet, by label; and the notes that name them, kept
    // up to date as the sliders move (the focus stays on the slider).
    const missingCases = () => { const shown = shownCases(); return cases.map((c, i) => i).filter((i) => !shown.includes(i)).map((i) => cases[i].label); };
    let warned = null, laterNote = null;
    const followNotes = () => {
        const missing = missingCases();
        if (warned) {
            if (!missing.length) {
                // Every case found: the warning goes, and the button is as before.
                warned.remove();
                warned = null;
                ready.textContent = "Explain what I saw";
            } else {
                warned.textContent = stillToFind(missing);
                app.typeset(warned);
            }
        }
        if (laterNote) {
            laterNote.textContent = missing.length ? notShownYet(missing) : "You have now found every case in the picture above.";
            app.typeset(laterNote);
        }
    };

    // The names, typeset once (kept out of sight), and copies of them for the
    // lines and for the picture (nameCache).
    const cache = nameCache(app, () => { update(false); showValues(); });
    const { holder, math: mathNode } = cache;
    namesUsed(act, names).forEach(cache.add);
    const render = (parts) => parts.map((part) => (typeof part === "string" ? part
        : part.matrix ? el("span", { class: "pee-matrix", role: "img", "aria-label": `the matrix with rows ${part.matrix[0]}, ${part.matrix[1]} and ${part.matrix[2]}, ${part.matrix[3]}` }, ...part.matrix.map((x) => el("span", { "aria-hidden": "true" }, x)))
        : mathNode(part.tex)));

    const update = (announce) => {
        const v = evaluate(act, fns, env);
        markCases(v, announce);
        picture.draw(v, names, mathNode);
        const lines = readouts(act, v, names);
        words.replaceChildren(...lines.flatMap(([term, text]) => [el("dt", {}, ...render(term)), el("dd", { "data-plain": plainOf(text) }, ...render(text))]));
        if (announce) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                const where = act.params.map((p) => sliderText(p, env[p.name]).say).join(", ");
                live.textContent = `${where}. ${lines.map(([term, text]) => `${plainOf(term)}: ${plainOf(text)}`).join(". ")}.`;
            }, 700);
        }
    };
    const values = [];
    const showValues = () => values.forEach((show) => show());
    for (const p of act.params) {
        const id = `${act.id}-${p.name}`;
        const out = el("span", { class: "pee-value no-math", "aria-hidden": "true" });
        // (its name for screen readers in plain text: the label is typeset)
        const input = el("input", { type: "range", id, min: String(p.min), max: String(p.max), step: String(p.step), value: String(p.start), "aria-label": untex(p.label) });
        const show = () => {
            const text = sliderText(p, env[p.name]);
            out.replaceChildren(...render(text.show));
            input.setAttribute("aria-valuetext", text.say);
        };
        values.push(show);
        input.addEventListener("input", () => {
            env[p.name] = Number(input.value);
            moved = true;
            show();
            update(true);
        });
        sliders.append(el("div", { class: "pee-slider" }, el("label", { for: id, class: "math names" }, p.label.split(" (")[0], p.label.includes(" (") ? el("span", { class: "help" }, ` (${p.label.split(" (").slice(1).join(" (")}`) : null), input, out));
    }
    const ready = el("button", { type: "button", class: "primary" }, "Explain what I saw");
    const caseBlock = cases.length ? [el("h6", { class: "readouts-title" }, "Cases to find"),
        el("p", { class: "help" }, "A ✓ marks each case once the picture has shown it."), el("ul", { class: "pee-cases" }, ...caseItems), caseLive] : [];
    const readyRow = el("div", { class: "actions" }, ready);
    step.append(sliders, el("figure", { class: "pee-figure" }, picture.node, el("figcaption", {}, legend)),
        el("h6", { class: "readouts-title" }, "What the picture shows, in words"), words, live, holder, ...caseBlock,
        el("p", { class: "help" }, cases.length ? "Find each case, then explain what you saw." : "Move at least one slider, then explain what you saw."), readyRow);
    stage.append(step);
    // The names first, then the lines that use them, then the rest.
    await app.typeset(holder);
    showValues();
    update(false);
    await app.typeset(step);
    // The labels in the picture keep their size when the picture changes
    // its own (the panel is made wider, the phone is turned): place them again.
    if (window.ResizeObserver) {
        let width = picture.node.clientWidth;
        new ResizeObserver(() => {
            const now = picture.node.clientWidth;
            if (!now || Math.abs(now - width) < 3) return;
            width = now;
            update(false);
        }).observe(picture.node);
    }
    ready.addEventListener("click", async () => {
        if (!moved) { app.say("Move a slider first, and watch what changes."); step.querySelector("input[type=range]").focus(); return; }
        const missing = missingCases();
        // A case not found yet: say which, once; the explanation stays one click away.
        if (missing.length && !warned) {
            warned = el("p", { class: "pee-remaining math", tabindex: "-1" }, stillToFind(missing));
            readyRow.before(warned);
            ready.textContent = "Go on to the explanation";
            await app.typeset(warned);
            warned.focus();
            return;
        }
        if (warned) warned.remove();
        warned = null;
        ready.remove();
        const s3 = await explain(app, act, stage, guess, missing, (note) => { laterNote = note; });
        s3.querySelector("h5").focus();
    });
    return step;
}

async function explain(app, act, stage, guess, missing = [], keep = () => {}) {
    const { el } = app;
    const step = el("section", { class: "pee-step", "aria-labelledby": `${act.id}-s3` }, el("h5", { id: `${act.id}-s3`, tabindex: "-1" }, "3. Explain"));
    const matched = guess === act.answer;
    // (with a case not found, the picture has not shown everything: the
    // verdict is about the answer, and the cases still to find are named)
    const partial = missing.length > 0;
    step.append(
        el("p", { class: `verdict ${matched ? "good" : "note"} math` }, matched ? (partial ? "✓ Your prediction matches the answer." : "✓ Your prediction matches what the picture shows.")
            : (partial ? "Your prediction does not match the answer." : "Your prediction does not match what the picture shows. That is what the picture is for:")),
        ...(partial ? [el("p", { class: "help math pee-not-shown" }, notShownYet(missing))] : []),
        el("p", { class: "math" }, el("strong", {}, "You predicted: "), act.choices[guess]),
        el("p", { class: "math" }, act.feedback[guess]));
    if (!matched) step.append(el("p", { class: "math" }, el("strong", {}, "What happens: "), act.choices[act.answer]));
    if (partial) keep(step.querySelector(".pee-not-shown"));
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
    for (const c of presentChoices(f)) fs.append(el("label", { class: "choice math" }, el("input", { type: "radio", name: `${act.id}-follow`, value: String(c.index) }), el("span", { class: "choice-text" }, c.text)));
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
        // The verdict and the authored feedback in one sentence (as in the
        // concept questions, modes.js verdictLine).
        const v = verdictParts(right, f.feedback[i]);
        const said = v.merged ? el("p", { class: "verdict-line math" }, el("span", { class: `verdict ${right ? "good" : "bad"}` }, v.head), v.rest)
            : el("p", { class: `verdict ${right ? "good" : "bad"}` }, v.head);
        feedback.append(said, ...(v.merged ? [] : [el("p", { class: "math" }, v.rest)]));
        if (!right) {
            feedback.append(el("p", { class: "ref-title" }, "Review first:"), app.refLinks(f.review));
            const reveal = el("button", { type: "button", class: "small" }, "Show the right answer");
            reveal.addEventListener("click", async () => {
                revealed = true;
                app.study.recordReveal(q);
                fs.querySelector(`input[value="${f.answer}"]`).closest("label").classList.add("correct");
                const shown = verdictParts(true, f.feedback[f.answer], "The right answer", false);
                reveal.parentElement.before(el("p", { class: "verdict-line revealed math" }, el("strong", {}, shown.head), shown.merged ? shown.rest : ": " + shown.rest));
                reveal.remove();
                await app.typeset(feedback);
            });
            feedback.append(el("div", { class: "actions" }, reveal));
        }
        if (corrected && right) said.after(el("p", { class: "help" }, "Recorded in My study as corrected: right on a later attempt."));
        await app.typeset(feedback);
        app.say(right ? "Right." : "Not this one. See the feedback below.");
    });
    return box;
}
