// The search itself: shared by the build (Node, scripts/companion/embed.js)
// and the companion page (the browser), so both treat text the same way.
//
// Two jobs, nothing else:
//   ask      a question  -> definitions, theorems, remarks, proofs, passages
//   similar  a problem   -> examples
// Each result is a unit of the book, shown as it is in the book, with a link.
// Nothing is generated: the companion only finds and shows.
//
// Ranking: the meaning of the text (embeddings of a small model that runs in
// the reader's browser) blended with the words it shares (BM25).

export const MODEL = "Xenova/bge-small-en-v1.5";

// bge models want this in front of a short query that looks for passages.
export const QUERY_PREFIX = "Represent this sentence for searching relevant passages: ";

export const JOBS = {
    ask: ["definition", "theorem", "remark", "proof", "passage", "misconception", "application"],
    similar: ["example"],
    visualize: ["figure"],
    theorem: ["theorem"],
    why: ["proof", "theorem", "remark"],
    concept: ["definition", "theorem", "remark"],
};

// Each job ranks like one of the two tuned ones.
const TUNED = { ask: "ask", similar: "similar", visualize: "ask", theorem: "ask", why: "ask", concept: "ask" };

// Nudges: a unit of the section being read, or in the explanation style the
// student chose, moves up a little (cosine scores of close matches differ by
// a few hundredths).
export const BOOST = { section: 0.02, style: 0.05 };
// A question that states a claim to test ("Is it true that ...", "Can a ...",
// "... always ...?"): a misconception may then come first.  For any other
// question it comes after the first part of the notes, unless its score is
// higher by more than this margin.
export const CLAIM = /\b(true|false|always|never|must|every|all|any|can (a|an|the|two|three|four|some|every)|could|is it|are they|does (a|an|every|the)|do all|whenever|possible)\b/i;
export const MISCONCEPTION_MARGIN = 0.08;
// How far below the last result a result in the preferred style may be and
// still take its place (Settings, "Explanations I prefer").
export const STYLE_REACH = 0.08;

// How much the shared words count next to the meaning (0 = meaning only).
// The blended score is  meaning + weight * words,  where meaning is the
// cosine of the two embeddings and words is BM25 scaled so that the best
// unit has 1.  Tuned on the queries in check.js.
export const KEYWORD_WEIGHT = { ask: 0.1, similar: 0.03 };

// When to say that nothing matches closely.  The best match is weak if its
// meaning score is below `low`, or below `unknown` while the query uses a
// word that the searched chapters never use, or a term of a chapter that is
// not searched (a sign that it is about something else, such as the inverse
// of a matrix when Chapters 1 and 2 are searched).
// Tuned on the queries in check.js; the results are shown either way.
// Under an answer (Ask), worked examples are shown when their meaning score
// is at least this.  Questions match examples less closely than problems do,
// so this is below WEAK.similar.low; the answer itself must not be weak.
export const EXAMPLES_UNDER_ANSWER = 0.62;

export const WEAK = {
    ask: { low: 0.58, unknown: 0.8 },
    similar: { low: 0.7, unknown: 0.76 },
};

// ------------------------------------------------------------------ text

const SYMBOLS = {
    alpha: "alpha", beta: "beta", gamma: "gamma", delta: "delta", lambda: "lambda",
    mathbb: "", mathbf: "", mathrm: "", operatorname: "", text: "", textbf: "",
    emph: "", vec: "", boldsymbol: "", left: "", right: "", big: "", Big: "",
    cdots: " ... ", ldots: " ... ", vdots: " ... ", dots: " ... ",
    neq: " not equal ", ne: " not equal ", leq: " <= ", geq: " >= ", le: " <= ", ge: " >= ",
    sim: " ~ ", to: " to ", rightarrow: " to ", leftrightarrow: " swap ",
    xrightarrow: " row operation ", mid: " | ", cdot: " * ", times: " * ",
    qquad: " ", quad: " ", R: "R", real: "R", amp: " ", lt: " < ", gt: " > ",
    in: " in ", infty: " infinity ", sum: " sum ", sqrt: " sqrt ",
};

const MATRIX = /\\begin\{(bmatrix|pmatrix|matrix|vmatrix|array)\}(\{[^}]*\})?/g;

// LaTeX and typed math into plain words and symbols, the same way on both
// sides: what the book says and what a student types.
const TYPED = {
    "\u2212": "-", "\u2013": "-", "\u00d7": "*", "\u00b7": "*", "\u2260": " not equal ",
    "\u2264": " <= ", "\u2265": " >= ", "\u2192": " to ", "\u211d": "R",
};

// Text with TeX in \( \) as plain text, for the places MathJax cannot go: an
// entry of a menu, a name read by a screen reader, the status line, a label
// drawn inside a picture.  \(A\vec{x}\) is Ax, \(\vec{b}_1\) is b₁, \(\R^n\)
// is Rⁿ, \(\vec{b}_{\parallel}\) is b∥.  Text outside \( \) is left as it is.
const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉", SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const UNTEX = [
    [/\\neq?(?![a-zA-Z])/g, "≠"], [/\\times(?![a-zA-Z])/g, "×"], [/\\lambda(?![a-zA-Z])/g, "λ"], [/\\theta(?![a-zA-Z])/g, "θ"],
    [/\\alpha(?![a-zA-Z])/g, "α"], [/\\(l?dots|cdots)(?![a-zA-Z])/g, "…"], [/\\cdot(?![a-zA-Z])/g, "·"], [/\\leq?(?![a-zA-Z])/g, "≤"],
    [/\\geq?(?![a-zA-Z])/g, "≥"], [/\\to(?![a-zA-Z])/g, "→"], [/\\mid(?![a-zA-Z])/g, "|"], [/\\circ(?![a-zA-Z])/g, "°"],
    [/\\det(?![a-zA-Z])/g, "det"], [/\\dim(?![a-zA-Z])/g, "dim"], [/\\R(?![a-zA-Z])/g, "R"], [/\\in(?![a-zA-Z])/g, "∈"],
    [/\\parallel(?![a-zA-Z])/g, "∥"], [/\\perp(?![a-zA-Z])/g, "⊥"], [/\\tfrac\{(\d+)\}\{(\d+)\}|\\frac\{(\d+)\}\{(\d+)\}/g, (m, a, b, c, d) => `${a || c}/${b || d}`],
];
// The verdict of a multiple-choice answer and its authored feedback, as one
// sentence: the authored feedback begins with "Right" or "Not quite", so the
// verdict takes that word instead of saying it a second time.
//   verdictParts(true, "Right (Definition 1.5).")  -> { head: "✓ Right", rest: " (Definition 1.5)." }
//   verdictParts(true, "Right: ...", "Right, with a hint") -> { head: "✓ Right, with a hint", rest: ": ..." }
// merged is false for feedback that does not begin with either word: the
// verdict is then a sentence of its own, and the feedback follows it.
export function verdictParts(right, text, word = null, mark = true) {
    const t = String(text || "");
    const m = t.match(/^(Right|Not quite)\b/);
    const sign = mark ? (right ? "✓ " : "✗ ") : "";
    if (!m) return { head: `${sign}${word || (right ? "Right" : "Not this one")}.`, rest: t, merged: false };
    let rest = t.slice(m[0].length);
    if (rest && !/^[\s.,:;(]/.test(rest)) rest = ". " + rest;
    return { head: `${sign}${word || m[1]}`, rest, merged: true };
}

// A typed answer with a decimal of three or more digits after the point is
// almost always rounded; the checks are exact, so it is never equal to the
// answer, and the student should be told so.
export const ROUNDED = /\d\.\d{3,}/;
export const ROUNDED_NOTE = "Your answer has rounded decimals. The companion checks exactly, so a rounded value is never equal to the answer: type fractions instead, as in 5/7.";

export function untex(text) {
    return String(text === null || text === undefined ? "" : text).replace(/\\\(([\s\S]*?)\\\)/g, (whole, tex) => {
        let s = tex.replace(/\\\{/g, "\u0001").replace(/\\\}/g, "\u0002");
        for (let k = 0; k < 3; k++) s = s.replace(/\\(vec|mathcal|mathbb|mathbf|mathrm|operatorname|text|overline|hat)\s*\{([^{}]*)\}/g, "$2");
        // a root, a norm, a fraction: \sqrt{5} is √5, \|x\| is ‖x‖, \frac{1}{2} is 1/2
        s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, (m, x) => (/^[\w.]+$/.test(x.trim()) ? `√${x.trim()}` : `√(${x.trim()})`)).replace(/\\\|/g, "‖");
        s = s.replace(/\\[td]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2").replace(/\\[td]?frac\s*(\d)\s*(\d)/g, "$1/$2");
        for (const [pattern, to] of UNTEX) s = s.replace(pattern, to);
        s = s.replace(/_\{?\s*([∥⊥])\s*\}?/g, "$1").replace(/\^\{?\s*°\s*\}?/g, "°");
        s = s.replace(/\^\{?-1\}?/g, "⁻¹").replace(/\^\{?T\}?/g, "ᵀ").replace(/\^\{?n\}?/g, "ⁿ").replace(/\^\{?\*\}?/g, "*");
        s = s.replace(/\^\{-(\d+)\}/g, (m, d) => "⁻" + [...d].map((c) => SUPERSCRIPTS[c]).join(""));
        s = s.replace(/-/g, "−");     // the minus sign
        s = s.replace(/_\{?(\d+)\}?/g, (m, d) => [...d].map((c) => SUBSCRIPTS[c]).join(""));
        s = s.replace(/\^\{?(\d+)\}?/g, (m, d) => [...d].map((c) => SUPERSCRIPTS[c]).join(""));
        s = s.replace(/_\{([^{}]*)\}/g, "_$1").replace(/\\(left|right|big|Big|bigl|bigr)(?![a-zA-Z])/g, "").replace(/\\[,;:! ]/g, " ");
        s = s.replace(/[{}]/g, "").replace(/\\[a-zA-Z]+/g, "").replace(/\u0001/g, "{").replace(/\u0002/g, "}");
        return s.replace(/\s+/g, " ").trim();
    });
}

export function plain(text) {
    let s = " " + String(text || "") + " ";
    // Typed math: x\u2081 (subscript one), x\u00b2, the minus sign.
    s = s.replace(/[\u2080-\u2089]/g, (c) => String(c.charCodeAt(0) - 0x2080));
    s = s.replace(/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079]/g, (c) => "^" + "0123456789"["\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079".indexOf(c)]);
    s = s.replace(/[\u2212\u2013\u00d7\u00b7\u2260\u2264\u2265\u2192\u211d]/g, (c) => TYPED[c]);
    s = s.replace(/\\\\/g, " ; ");
    s = s.replace(/\\(phantom|hphantom|vphantom)\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, " ");
    s = s.replace(/\\text\{([^}]*)\}/g, "$1");
    s = s.replace(MATRIX, " matrix [ ");
    s = s.replace(/\\end\{(bmatrix|pmatrix|matrix|vmatrix|array)\}/g, " ] ");
    s = s.replace(/\\(begin|end)\{[^}]*\}/g, " ");
    s = s.replace(/\\[()[\]]/g, " ");
    s = s.replace(/\\[,;:! ]/g, " ");
    s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, " ($1)/($2) ");
    s = s.replace(/\\([a-zA-Z]+)/g, (m, name) => (name in SYMBOLS ? SYMBOLS[name] : " " + name + " "));
    s = s.replace(/&/g, " ");
    // x_1, x_{12}, a_{ij}  ->  x1, x12, aij
    s = s.replace(/([A-Za-z])_\{([A-Za-z0-9]+)\}/g, "$1$2");
    s = s.replace(/([A-Za-z])_([A-Za-z0-9])/g, "$1$2");
    s = s.replace(/[{}$]/g, " ");
    return s.replace(/\s+/g, " ").trim();
}

const STOP = new Set((
    "a an and are as at be by can do does for from has have how i if in into is it its " +
    "of on or so that the then there these this those to was what when where which " +
    "why will with you your we our me my find show let use using given each all any"
).split(" "));

// Words a student may use for the book's terms.
const SAME = {
    rref: "reduced row echelon", ref: "row echelon", echelon: "echelon",
    pivots: "pivot", eqn: "equation", eqns: "equations", sol: "solution", sols: "solutions",
    soln: "solution", solns: "solutions", vars: "variables", var: "variable",
    gaussian: "row reduction", gauss: "row reduction", elimination: "row reduction",
    inconsistant: "inconsistent", consistant: "consistent",
    inversion: "inverse", inverting: "inverse", invert: "inverse",
};

function stem(w) {
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
    return w;
}

export function words(text) {
    const out = [];
    // Sizes typed as 3x3 or 2 x 3 are the 3 × 3 of the notes.
    const t = plain(text).toLowerCase().replace(/(\d)\s*[x×]\s*(?=\d)/g, "$1 ");
    for (let w of t.split(/[^a-z0-9]+/)) {
        if (!w) continue;
        if (SAME[w]) {
            for (const v of SAME[w].split(" ")) out.push(stem(v));
            continue;
        }
        if (STOP.has(w)) continue;
        if (w.length < 2 && !/[0-9]/.test(w)) continue;
        out.push(stem(w));
    }
    return out;
}

// What a unit is embedded and searched as: its label, title and statement.
// (Adding the start of an example's solution helped with Chapter 1 alone and
// hurt with Chapters 1 and 2, so the solution is left out.)
export function unitText(u) {
    const head = [u.label, u.title].filter(Boolean).join(". ");
    return plain((head ? head + ". " : "") + u.text);
}

// Both jobs look for passages, so both get the prefix (it helps the
// similar-example search too, on Chapters 1 and 2).
export function queryText(job, q) {
    return QUERY_PREFIX + plain(q);
}

// ------------------------------------------------- terms of later chapters

// Defined terms and title words of the chapters that are not searched, so
// that a question about one of them can be told where it belongs.  Built
// once, at build time, from the whole book (extract.py: book_terms).
// A term is left out if a searched chapter defines it, uses it three times
// or more, or if it is too common a word to point anywhere.
const GENERIC = new Set((
    "application|applications|two more examples|finding the cat|look at image recognition|" +
    "plane of cats|prototype|reference pictures|score|threshold|trace|supervised|weight picture|" +
    "grain|pixels|negative|size|square|sign|products|difference|average|midpoint|image|domain|" +
    "range|onto|dangling|real numbers|coordinates|heat|levers|triangles|system|variables|vector|" +
    "vectors|equivalent|coefficients|an inverse|row operations|transformation|transformations"
).split("|"));

export function laterTerms(units, candidates, searched) {
    const inScope = new Set(searched.map(String));
    const key = (t) => words(t).join(" ");
    const own = new Set(candidates.filter(([, c]) => inScope.has(String(c))).map(([t]) => key(t)));
    const text = units.map((u) => " " + words(unitText(u) + " " + (u.extra || "")).join(" ") + " ").join("\n");
    const found = new Map();
    for (const [term, chapter] of candidates) {
        if (inScope.has(String(chapter)) || GENERIC.has(term)) continue;
        const k = key(term);
        if (!k || own.has(k)) continue;
        if (text.split(" " + k + " ").length - 1 >= 3) continue;
        const entry = found.get(k) || { term, chapters: [], w: k.split(" ") };
        if (!entry.chapters.includes(Number(chapter))) entry.chapters.push(Number(chapter));
        found.set(k, entry);
    }
    return [...found.values()].map((e) => ({ ...e, chapters: e.chapters.sort((a, b) => a - b) }));
}

// The terms of later chapters that a query uses, longest first.
export function laterHits(later, query) {
    if (!later || !later.length) return [];
    const q = " " + words(query).join(" ") + " ";
    return later.filter((e) => q.includes(" " + e.w.join(" ") + " ")).sort((a, b) => b.w.length - a.w.length);
}

// ------------------------------------------------------------- vectors

// Vectors are stored as signed bytes: v[i] = round(127 * x[i] / max|x|).
export function packVector(x) {
    let m = 0;
    for (const v of x) m = Math.max(m, Math.abs(v));
    const scale = m > 0 ? 127 / m : 1;
    const bytes = new Int8Array(x.length);
    for (let i = 0; i < x.length; i++) bytes[i] = Math.round(x[i] * scale);
    return bytes;
}

export function toBase64(bytes) {
    const u8 = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (typeof Buffer !== "undefined") return Buffer.from(u8).toString("base64");
    let s = "";
    for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
    return btoa(s);
}

export function fromBase64(b64) {
    let u8;
    if (typeof Buffer !== "undefined") {
        u8 = new Uint8Array(Buffer.from(b64, "base64"));
    } else {
        const s = atob(b64);
        u8 = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
    }
    const bytes = new Int8Array(u8.buffer);
    let n = 0;
    for (const v of bytes) n += v * v;
    n = Math.sqrt(n) || 1;
    const out = new Float32Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] / n;
    return out;
}

function dot(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
}

// ------------------------------------------------------------------ BM25

export class Keywords {
    constructor(units) {
        this.docs = units.map((u) => {
            const tf = new Map();
            // The statement only: the words of a solution's working are noise here.
            const ws = words([u.label, u.title, u.title, u.text].join(" "));
            for (const w of ws) tf.set(w, (tf.get(w) || 0) + 1);
            return { tf, len: ws.length };
        });
        this.avg = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
        this.df = new Map();
        for (const d of this.docs) for (const w of d.tf.keys()) this.df.set(w, (this.df.get(w) || 0) + 1);
        this.n = this.docs.length;
    }
    // Words of the query (4 letters or more) that no unit uses.
    unknown(query) {
        return [...new Set(words(query))].filter((w) => /^[a-z]{4,}$/.test(w) && !this.df.has(w));
    }
    scores(query, keep) {
        const q = [...new Set(words(query))];
        const k1 = 1.2, b = 0.75;
        return this.docs.map((d, i) => {
            if (keep && !keep(i)) return 0;
            let s = 0;
            for (const w of q) {
                const f = d.tf.get(w);
                if (!f) continue;
                const df = this.df.get(w) || 0;
                const idf = Math.log(1 + (this.n - df + 0.5) / (df + 0.5));
                s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / this.avg));
            }
            return s;
        });
    }
}

// --------------------------------------------------------------- search

// index: { units: [...], vectors: [Float32Array, ...], later: [...] }
// qvec:  the query's embedding (normalized), or null if the model is not
//        available (then the words alone decide).
// opts: { section: id of the section being read, style: "geometric" | ...,
//         styles: { unitId: style }, exclude: [unit ids], kinds: [...] }
export function search(index, keywords, job, query, qvec, howMany = 3, opts = {}) {
    const tuned = TUNED[job] || "ask";
    const kinds = new Set(opts.kinds || JOBS[job]);
    const exclude = new Set(opts.exclude || []);
    const keep = (i) => kinds.has(index.units[i].kind) && !exclude.has(index.units[i].id)
        && !(opts.onlySection && index.units[i].sec !== opts.section);
    const kw = keywords.scores(query, keep);
    let kwMax = 0;
    index.units.forEach((u, i) => { if (keep(i)) kwMax = Math.max(kwMax, kw[i]); });

    const weight = qvec ? KEYWORD_WEIGHT[tuned] : 1;
    const scored = [];
    index.units.forEach((u, i) => {
        if (!keep(i)) return;
        const meaning = qvec ? dot(qvec, index.vectors[i]) : 0;
        const shared = kwMax > 0 ? kw[i] / kwMax : 0;
        let score = qvec ? meaning + weight * shared : shared;
        if (opts.section && u.sec === opts.section) score += BOOST.section;
        if (opts.style && opts.style !== "any" && opts.styles && opts.styles[u.id] === opts.style) score += BOOST.style;
        scored.push({ i, unit: u, score, meaning, shared });
    });
    scored.sort((a, b) => b.score - a.score);

    // One result per place in the book: a proof does not crowd out its
    // theorem's neighbour, and passages of one subsection count once (the
    // best of them stands for the subsection).
    const out = [];
    const seen = new Set();
    let misconceptions = 0;
    for (const r of scored) {
        const key = r.unit.kind === "passage" ? r.unit.page + "|" + r.unit.label : r.unit.id;
        if (seen.has(key)) continue;
        // One misconception among the results is enough: the others would
        // crowd out the notes.
        if (r.unit.kind === "misconception" && misconceptions++ >= 1) continue;
        seen.add(key);
        out.push(r);
        if (out.length >= howMany) break;
    }
    // A misconception answers "is it true that ...?"; for a question that asks
    // how or why, it comes after the first part of the notes unless it is
    // clearly the better match.
    if (out.length > 1 && out[0].unit.kind === "misconception" && !CLAIM.test(query)) {
        const k = out.findIndex((r) => r.unit.kind !== "misconception");
        if (k > 0 && out[0].score - out[k].score < MISCONCEPTION_MARGIN) out.unshift(...out.splice(k, 1));
    }
    // A preferred kind of explanation (Settings) that none of the results has:
    // the best result of that kind takes the last place, if it is close.
    const prefers = (r) => opts.styles && opts.styles[r.unit.id] === opts.style;
    if (opts.style && opts.style !== "any" && out.length && !out.some(prefers)) {
        const last = out[out.length - 1];
        const alt = scored.find((r) => prefers(r) && !out.includes(r) && !(r.unit.kind === "passage" && out.some((o) => o.unit.kind === "passage" && o.unit.page === r.unit.page && o.unit.label === r.unit.label)));
        if (alt && last.score - alt.score <= STYLE_REACH) out[out.length - 1] = alt;
    }
    const unknown = keywords.unknown(query);
    const later = laterHits(index.later, query);
    const elsewhere = unknown.length > 0 || later.length > 0;
    let weak;
    if (!out.length) {
        weak = true;
    } else if (qvec) {
        const best = out[0].meaning;
        weak = best < WEAK[tuned].low || (elsewhere && best < WEAK[tuned].unknown);
    } else {
        weak = kwMax === 0 || elsewhere;
    }
    return { results: out, weak, unknown, later: weak ? later : [] };
}
