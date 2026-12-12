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
    ask: ["definition", "theorem", "remark", "proof", "passage"],
    similar: ["example"],
};

// How much the shared words count next to the meaning (0 = meaning only).
// The blended score is  meaning + weight * words,  where meaning is the
// cosine of the two embeddings and words is BM25 scaled so that the best
// unit has 1.  Tuned on the queries in check.js.
export const KEYWORD_WEIGHT = { ask: 0.1, similar: 0 };

// When to say that nothing matches closely.  The best match is weak if its
// meaning score is below `low`, or below `unknown` while the query uses a
// word that the searched chapters never use (a sign that it is about
// something else, such as eigenvalues when only Chapter 1 is searched).
// Tuned on the queries in check.js; the results are shown either way.
export const WEAK = {
    ask: { low: 0.58, unknown: 0.8 },
    similar: { low: 0.7, unknown: 0.74 },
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
};

function stem(w) {
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
    return w;
}

export function words(text) {
    const out = [];
    for (let w of plain(text).toLowerCase().split(/[^a-z0-9]+/)) {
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

// What a unit is embedded and searched as.  An example brings the start of
// its solution along: the method it uses (row reduce, read off the free
// variables, ...) is often what a student's problem has in common with it.
export const SOLUTION_CHARS = 600;
export function unitText(u) {
    const head = [u.label, u.title].filter(Boolean).join(". ");
    let t = plain((head ? head + ". " : "") + u.text);
    if (u.kind === "example" && u.extra) t += " " + plain(u.extra).slice(0, SOLUTION_CHARS);
    return t;
}

export function queryText(job, q) {
    const p = plain(q);
    return job === "ask" ? QUERY_PREFIX + p : p;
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

// index: { units: [...], vectors: [Float32Array, ...] }
// qvec:  the query's embedding (normalized), or null if the model is not
//        available (then the words alone decide).
export function search(index, keywords, job, query, qvec, howMany = 3) {
    const kinds = new Set(JOBS[job]);
    const keep = (i) => kinds.has(index.units[i].kind);
    const kw = keywords.scores(query, keep);
    let kwMax = 0;
    index.units.forEach((u, i) => { if (keep(i)) kwMax = Math.max(kwMax, kw[i]); });

    const weight = qvec ? KEYWORD_WEIGHT[job] : 1;
    const scored = [];
    index.units.forEach((u, i) => {
        if (!keep(i)) return;
        const meaning = qvec ? dot(qvec, index.vectors[i]) : 0;
        const shared = kwMax > 0 ? kw[i] / kwMax : 0;
        const score = qvec ? meaning + weight * shared : shared;
        scored.push({ i, unit: u, score, meaning, shared });
    });
    scored.sort((a, b) => b.score - a.score);

    // One result per place in the book: a proof does not crowd out its
    // theorem's neighbour, two runs of one subsection count once.
    const out = [];
    const seen = new Set();
    for (const r of scored) {
        const key = r.unit.kind === "passage" ? r.unit.page + "|" + r.unit.label + "|" + r.unit.id : r.unit.id;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(r);
        if (out.length >= howMany) break;
    }
    const unknown = keywords.unknown(query);
    let weak;
    if (!out.length) {
        weak = true;
    } else if (qvec) {
        const best = out[0].meaning;
        weak = best < WEAK[job].low || (unknown.length > 0 && best < WEAK[job].unknown);
    } else {
        weak = kwMax === 0 || unknown.length > 0;
    }
    return { results: out, weak, unknown };
}
