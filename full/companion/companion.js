// The companion page: modes, search, results, settings and the link to the
// book.  See scripts/COMPANION.md.  The ranking lives in core.js, the math
// engine in engine.js, the study history in study.js, and the modes other
// than the two searches in modes.js.

import { MODEL, JOBS, Keywords, search, queryText, fromBase64, plain, untex, EXAMPLES_UNDER_ANSWER } from "./core.js";
import { study, settings } from "./study.js";
import { MODES, PRACTICE_FOR } from "./modes.js";
import * as E from "./engine.js";

const $ = (id) => document.getElementById(id);
const inPanel = window.parent !== window;
const STATE = "m53-companion-state";
const HOW_MANY = 3;
const params = new URLSearchParams(location.search);

const KIND_NAMES = {
    example: "Example", definition: "Definition", theorem: "Theorem", remark: "Remark", proof: "Proof",
    passage: "From the text", figure: "Figure", misconception: "Common misconception", application: "Application",
};

// ------------------------------------------------------------------ the app

export const app = {
    index: null,          // { units, vectors, later, dtype, transformers }
    content: null,        // content.json
    keywords: null,
    byId: new Map(),
    proofOf: new Map(),   // theorem id -> proof unit
    ctx: { page: "", sec: "", title: "" },
    scopeText: "the notes",
    inPanel,
    E,
    study,
    settings,
    params,
};

// --------------------------------------------------------------- utilities

export function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) node.append(c.nodeType ? c : document.createTextNode(String(c)));
    return node;
}
app.el = el;

// The status line (read out by screen readers) is plain text: math written
// in TeX is put into words and symbols (untex).
export function say(text) {
    $("status").textContent = untex(text);
}
app.say = say;

// [1, 2] -> "Chapters 1 and 2", [1, 2, 3] -> "Chapters 1–3", [6, 7, 10] -> "Chapters 6, 7 and 10"
function chapterList(list) {
    const n = list.map(Number).sort((a, b) => a - b);
    if (n.length === 1) return `Chapter ${n[0]}`;
    const run = n.every((c, i) => i === 0 || c === n[i - 1] + 1);
    if (run && n.length > 2) return `Chapters ${n[0]}–${n[n.length - 1]}`;
    return `Chapters ${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}
app.chapterList = chapterList;

// MathJax typesets one request at a time: requests are chained, and the
// book's macros (index.json) are defined before the first one.
let macrosDone = false;
let typesetting = Promise.resolve();
async function typesetNow(node) {
    if (!window.MathJax || !window.MathJax.startup) {
        await new Promise((resolve) => {
            if (document.readyState === "complete") resolve();
            else window.addEventListener("load", resolve, { once: true });
        });
    }
    if (!window.MathJax || !window.MathJax.startup) return;
    await window.MathJax.startup.promise;
    if (!macrosDone && $("macros").textContent) {
        await window.MathJax.typesetPromise([$("macros")]);
        macrosDone = true;
    }
    if (!node || !node.isConnected) return;
    await window.MathJax.typesetPromise([node]);
    quietNames(node);
}
// MathJax makes every formula a stop of the Tab key, so that it can be
// explored.  The name of a field, of a slider or of a line in a picture (the
// vector x, the matrix A) is not something to explore: where an element has
// the class "names", its formulas are typeset and left out of the Tab order.
// The field itself is the stop, and it has the same name in plain text.
function quietNames(node) {
    const parts = node.closest(".names") ? [node] : node.querySelectorAll(".names");
    for (const part of parts) {
        for (const formula of part.querySelectorAll("mjx-container[tabindex='0']")) formula.setAttribute("tabindex", "-1");
    }
}
export function typeset(node) {
    typesetting = typesetting.then(() => typesetNow(node)).catch((error) => console.error(error));
    return typesetting;
}
app.typeset = typeset;

// A result opened in the notes.  In the panel, the book's page shows it.
// In a tab of its own (opened with the panel's "Open in new tab", or
// directly) the companion stays, and the notes are shown in their own tab:
// the one the companion was opened from (the launcher named it "m53-notes"),
// or a new one.
export function openInNotes(page, id) {
    if (!page) return;
    if (inPanel) {
        window.parent.postMessage({ source: "m53-companion", action: "open", page, id }, location.origin);
        return;
    }
    const url = new URL(`../${page}`, location.href);
    if (id) url.hash = id;
    const notes = window.open(url.href, "m53-notes");
    if (notes) {
        try { notes.focus(); } catch (e) { /* the browser decides */ }
        say("Shown in the tab with the notes.");
    } else {
        location.href = url.href;   // pop-ups blocked: here, as before
    }
}
app.openInNotes = openInNotes;

function loadState() {
    try { return JSON.parse(sessionStorage.getItem(STATE) || "{}"); } catch (e) { return {}; }
}
function saveState(extra) {
    try {
        sessionStorage.setItem(STATE, JSON.stringify(Object.assign(loadState(), extra || {})));
    } catch (e) {}
}
app.loadState = loadState;
app.saveState = saveState;

// --------------------------------------------------------------- the data

async function loadData() {
    const [indexResponse, contentResponse] = await Promise.all([fetch("index.json"), fetch("content.json")]);
    if (!indexResponse.ok) throw new Error(`index.json: ${indexResponse.status}`);
    const data = await indexResponse.json();
    app.index = {
        units: data.units,
        vectors: data.units.map((u) => fromBase64(u.v)),
        later: data.later || [],
        dtype: data.dtype || "q8",
        transformers: data.transformers,
    };
    app.content = contentResponse.ok ? await contentResponse.json() : { topics: [], hints: {}, quiz: [], prerequisites: {}, prerequisites_auto: {}, relations: [], graph: { nodes: {}, edges: [] }, styles: {} };
    app.keywords = new Keywords(data.units);
    for (const u of data.units) {
        if (!app.byId.has(u.id)) app.byId.set(u.id, u);
        if (u.kind === "proof" && u.anchor_parent) app.proofOf.set(u.anchor_parent, u);
    }
    $("macros").textContent = data.macros || "";
    const chapters = data.chapters || [];
    app.chapters = chapters.map(Number);
    app.scopeText = chapters.length ? chapterList(chapters) : "the notes";
    const taught = [...new Set(app.content.topics.map((t) => t.chapter))];
    $("scope").textContent = `Searches ${app.scopeText} of the notes (a prototype).` +
        (taught.length ? ` Hints, quizzes and other teaching content: ${chapterList(taught)}.` : "");
}

// --------------------------------------------------------------- the model
//
// The model (about 50 MB the first time) is loaded only when a search needs
// it, and never just because the panel opened.  Until it is ready, results
// come from matching words, and are refined when it is.

let extractor = null, modelFailed = false, modelPromise = null;

export function loadModel() {
    if (modelPromise) return modelPromise;
    modelPromise = (async () => {
        if (typeof WebAssembly !== "object") throw new Error("no WebAssembly");
        const here = new URL(".", import.meta.url);
        // transformers.js from the CDN, at the version the index was built
        // with; the model and the WebAssembly come from this site.
        const { pipeline, env } = await import(app.index.transformers);
        env.allowRemoteModels = false;
        env.allowLocalModels = true;
        // A path, not a full URL: with a URL, transformers.js takes the
        // files for remote ones and (remote models being off) skips the
        // tokenizer.
        env.localModelPath = new URL("model/", here).pathname;
        env.backends.onnx.wasm.wasmPaths = {
            mjs: new URL("vendor/ort-wasm-simd-threaded.mjs", here).href,
            wasm: new URL("vendor/ort-wasm-simd-threaded.wasm", here).href,
        };
        env.backends.onnx.wasm.numThreads = 1;
        const files = new Map();
        const onProgress = (p) => {
            if (p.status !== "progress" || !p.total) return;
            files.set(p.file, [p.loaded, p.total]);
            let loaded = 0, total = 0;
            for (const [l, t] of files.values()) { loaded += l; total += t; }
            const pct = Math.min(100, Math.round((100 * loaded) / total));
            $("progress").value = pct;
            if (total > 5e6) $("progress-wrap").hidden = false;
        };
        extractor = await pipeline("feature-extraction", MODEL, { dtype: app.index.dtype, device: "wasm", progress_callback: onProgress });
        $("progress-wrap").hidden = true;
        return extractor;
    })().catch((error) => {
        console.warn("companion: the model could not start; matching words only.", error);
        modelFailed = true;
        $("progress-wrap").hidden = true;
        return null;
    });
    return modelPromise;
}
app.loadModel = loadModel;

// Start the download when a student shows the intent to search, unless the
// device asks to save data.
function warmUp() {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!saveData) loadModel();
}
app.warmUp = warmUp;

// One query is often searched twice (an answer, then worked examples), and
// every job embeds the same text, so the last vector is kept.
let lastEmbedded = { text: null, vector: null };
async function embed(job, q) {
    const text = queryText(job, q);
    if (lastEmbedded.text === text) return lastEmbedded.vector;
    const out = await extractor(text, { pooling: "cls", normalize: true });
    lastEmbedded = { text, vector: Float32Array.from(out.data) };
    return lastEmbedded.vector;
}

// Search; calls onResult once, or twice (words first, then meaning).
export async function find(job, query, opts, onResult, howMany = HOW_MANY) {
    const o = Object.assign({ styles: app.content.styles, style: settings.load().style }, opts || {});
    if (extractor) {
        await onResult(search(app.index, app.keywords, job, query, await embed(job, query), howMany, o), { final: true });
        return;
    }
    if (!modelFailed) {
        await onResult(search(app.index, app.keywords, job, query, null, howMany, o), { final: false });
        await loadModel();
    }
    if (extractor) await onResult(search(app.index, app.keywords, job, query, await embed(job, query), howMany, o), { final: true, refined: true });
    else await onResult(search(app.index, app.keywords, job, query, null, howMany, o), { final: true, wordsOnly: true });
}
app.find = find;

// ------------------------------------------------------------------ cards

function weakMessage(job, later) {
    const problem = job === "similar" || job === "hint";
    if (later && later.length) {
        const where = chapterList(later[0].chapters);
        const those = /^Chapters/.test(app.scopeText) ? "those chapters" : "that chapter";
        return (problem ? "This problem looks like it is about" : "This looks like a question about") +
            ` a topic of ${where} (“${later[0].term}”). The search covers ${app.scopeText} only for now. ` +
            (problem ? `The nearest examples in ${those}:` : `The nearest parts of ${those}:`);
    }
    if (problem) return `No example in ${app.scopeText} is close to this problem. These are the nearest ones:`;
    if (job === "visualize") return `No figure in ${app.scopeText} matches this closely. These are the nearest ones:`;
    return `Nothing in ${app.scopeText} answers this closely. These are the nearest parts of the notes:`;
}
app.weakMessage = weakMessage;

// No close match (December 14, 2026, after the live review: "How do I bake
// sourdough bread?" was answered with a Chapter 7 passage under "Where the
// notes answer this").  The heading says that nothing matches, and the
// nearest parts of the notes stay folded behind a button: shown only if the
// student asks for them, under a heading that says what they are.
const WEAK = {
    ask: { heading: "No close match in the notes", show: "Show related sections", shown: "Related sections, not an answer" },
    similar: { heading: "No close example in the notes", show: "Show the nearest examples", shown: "The nearest examples, not close to your problem" },
    visualize: { heading: "No close figure in the notes", show: "Show the nearest figures", shown: "The nearest figures, not close to your request" },
};
function weakNote(job, later) {
    const what = job === "similar" ? "No worked example" : job === "visualize" ? "No figure" : "Nothing";
    if (later && later.length) {
        return `This looks like a question about a topic of ${chapterList(later[0].chapters)} (“${later[0].term}”). The search covers ${app.scopeText} only for now.`;
    }
    return `${what} in ${app.scopeText} ${job === "ask" ? "answers this" : "matches this"} closely. The companion searches the notes; it does not make up an answer of its own.`;
}
// `section`: a results section with a heading, a .weak paragraph and a .list.
function weakGate(section, job, weak, later, heading) {
    const h = section.querySelector(".results-heading");
    const note = section.querySelector(".weak");
    const list = section.querySelector(".list");
    let more = section.querySelector(".show-related");
    if (more) more.remove();
    note.hidden = !weak;
    if (!weak) { h.textContent = heading; note.textContent = ""; list.hidden = false; return; }
    const w = WEAK[job] || WEAK.ask;
    h.textContent = w.heading;
    note.textContent = weakNote(job, later);
    list.hidden = true;
    more = el("button", { type: "button", class: "small", "aria-expanded": "false" }, w.show);
    more.addEventListener("click", () => {
        const open = list.hidden;
        list.hidden = !open;
        more.setAttribute("aria-expanded", String(open));
        more.textContent = open ? "Hide them" : w.show;
        h.textContent = open ? w.shown : w.heading;
    });
    note.after(el("div", { class: "actions show-related" }, more));
}
app.weakGate = weakGate;

function titleOf(u) {
    if (u.kind === "passage") return { kind: KIND_NAMES.passage, rest: u.label };
    if (u.kind === "misconception") return { kind: KIND_NAMES.misconception, rest: "" };
    if (u.kind === "application") return { kind: "Application", rest: u.title };
    return { kind: u.label || KIND_NAMES[u.kind], rest: u.title || "" };
}
app.titleOf = titleOf;

function whereLine(u) {
    if (u.kind === "passage") return u.section && u.label !== u.section ? `Section ${u.section}` : "";
    if (u.kind === "misconception" || u.kind === "application") return "";
    return u.where ? `In ${u.where}` : "";
}

let cardCount = 0;
let voice = null;

// A link that opens a place in the notes (in the book beside the panel, or
// in the tab with the notes when the companion has a tab of its own).
function noteLink(u, text, attrs = {}) {
    const a = el("a", Object.assign({ href: `../${u.page}#${u.id}` }, attrs), text);
    a.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        openInNotes(u.page, u.id);
    });
    return a;
}
app.noteLink = noteLink;

function refLinks(ids) {
    const list = el("ul", { class: "ref-links" });
    for (const id of ids || []) {
        const r = app.byId.get(id);
        if (!r) continue;
        const t = titleOf(r);
        list.append(el("li", {}, noteLink(r, `${t.kind}${t.rest ? " " + t.rest : ""}`, { class: "math" })));
    }
    return list;
}
app.refLinks = refLinks;

// A result card.  options: { openLabel, actions: (unit) => [buttons] }
export function card(u, options = {}) {
    const n = ++cardCount;
    const art = el("article", { class: `result kind-${u.kind}`, "aria-labelledby": `c${n}-title` });
    const t = titleOf(u);
    const h = el("h3", { id: `c${n}-title`, class: "math" }, el("span", { class: "kind" }, t.kind), t.rest ? ` ${t.rest}` : "");
    art.append(h);
    const w = whereLine(u);
    if (w) art.append(el("p", { class: "where math" }, w));

    const depth = settings.load().depth;
    const body = el("div", { class: `preview math depth-${depth}`, id: `c${n}-body` });
    if (u.kind === "misconception") {
        body.classList.add("open");
        body.append(
            el("p", {}, el("strong", {}, "The mistake: "), el("span", { class: "claim" }, u.claim)),
            el("p", {}, el("strong", {}, "What is true: "), u.truth),
            u.counterexample ? el("p", {}, el("strong", {}, "Counterexample: "), u.counterexample) : null,
            el("p", { class: "ref-title" }, "In the notes:"), refLinks(u.refs),
        );
    } else if (u.kind === "application") {
        body.classList.add("open");
        body.append(el("p", {}, u.body || u.text), el("p", { class: "ref-title" }, "In the notes:"), refLinks(u.refs));
    } else {
        body.innerHTML = u.html;   // built from the book's own pages at build time
        if (u.kind === "figure") body.prepend(el("p", { class: "fig-note" }, u.interactive ? "An interactive figure." : "A figure."));
    }
    art.append(body);

    if (u.kind === "figure") {
        const desc = figureDescription(u);
        if (desc.length) {
            const d = el("details", { class: "describe" }, el("summary", {}, "Describe the figure in words"));
            for (const line of desc) d.append(el("p", { class: "math" }, line));
            art.append(d);
        }
    }

    const actions = el("div", { class: "result-actions" });
    if (u.kind !== "misconception" && u.kind !== "application") {
        const more = el("button", { type: "button", class: "more", hidden: true, "aria-expanded": "false", "aria-controls": body.id }, "Show all");
        more.addEventListener("click", () => {
            const open = body.classList.toggle("open");
            more.textContent = open ? "Show less" : "Show all";
            more.setAttribute("aria-expanded", String(open));
        });
        actions.append(more);
        if (u.page) actions.append(noteLink(u, options.openLabel || "Open in the notes", { class: "open-link", "aria-describedby": h.id }));
    }
    if (u.kind === "figure" && u.interactive) {
        const explore = el("button", { type: "button", class: "small" }, "Explore it here");
        explore.addEventListener("click", () => {
            if (art.querySelector("iframe")) return;
            const frame = el("iframe", { class: "explorer", title: `${u.label}: interactive figure`, src: `../${u.interactive}` });
            art.insertBefore(frame, actions);
            explore.disabled = true;
        });
        actions.append(explore);
    }
    if (options.actions) for (const b of options.actions(u)) if (b) actions.append(b);
    if (u.kind !== "passage") {
        const saved = study.isBookmarked(u.id);
        const star = el("button", { type: "button", class: "small bookmark", "aria-pressed": String(saved), "aria-describedby": h.id }, saved ? "Saved" : "Save");
        star.addEventListener("click", () => {
            const now = study.toggleBookmark(u);
            star.setAttribute("aria-pressed", String(now));
            star.textContent = now ? "Saved" : "Save";
            say(now ? "Saved to My study." : "Removed from My study.");
        });
        actions.append(star);
    }
    if (settings.load().speak && voice) {
        const speak = el("button", { type: "button", class: "small", "aria-describedby": h.id }, "Read aloud");
        speak.addEventListener("click", () => readAloud(art));
        actions.append(speak);
    }
    art.append(actions);
    return art;
}
app.card = card;

function figureDescription(u) {
    const lines = [];
    if (u.description) lines.push(u.description);
    const m = (u.interactive || "").match(/[?&]mat=([^&]+)/);
    if (m) {
        try {
            const A = decodeURIComponent(m[1]).split(":").map((row) => row.split(",").map((x) => E.Q.parse(x)));
            lines.push(...E.describeTransformation(A));
            lines.push("In the explorer, drag the input vector (or press Tab and use the arrow keys) and watch its output. The deep wine set is the solution set of \\(T(\\vec{x}) = \\vec{b}\\); the olive set is the range.");
        } catch (e) { /* not a matrix */ }
    }
    return lines;
}
app.figureDescription = figureDescription;

export async function showCards(list, units, options = {}) {
    list.textContent = "";
    for (const u of units) list.append(el("li", {}, card(u, options)));
    await typeset(list);
    fitPreviews(list);
}
app.showCards = showCards;

function fitPreviews(root) {
    root.querySelectorAll(".preview").forEach((p) => {
        if (p.classList.contains("open") && !p.parentElement.querySelector(".more")) return;
        const clipped = p.scrollHeight > p.clientHeight + 4;
        p.classList.toggle("clipped", clipped);
        const more = p.parentElement.querySelector(".more");
        if (more) more.hidden = !clipped && !p.classList.contains("open");
    });
}
app.fitPreviews = fitPreviews;

// --------------------------------------------------------- reading aloud
//
// Only with a voice that runs on the device (speechSynthesis voices marked
// localService), so that nothing is sent anywhere.  Math is read from
// MathJax's speech text when there is one, or as its symbols.

function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = speechSynthesis.getVoices().filter((v) => v.localService && /^en/i.test(v.lang));
    voice = voices.find((v) => v.default) || voices[0] || null;
    $("speak-row").hidden = !voice;
}

function speakable(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll(".result-actions, details, iframe").forEach((x) => x.remove());
    copy.querySelectorAll("mjx-container").forEach((m) => {
        const inner = m.querySelector("[data-semantic-speech]");
        const speech = m.getAttribute("aria-label") || (inner && inner.getAttribute("data-semantic-speech")) || "";
        const mml = m.querySelector("mjx-assistive-mml");
        m.replaceWith(document.createTextNode(" " + (speech || (mml ? mml.textContent : m.textContent)) + " "));
    });
    return copy.textContent.replace(/\s+/g, " ").trim();
}

function readAloud(node) {
    if (!voice) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(speakable(node));
    u.voice = voice;
    u.lang = voice.lang;
    speechSynthesis.speak(u);
}
app.speakable = speakable;

// ------------------------------------------------------------ the modes

const SEARCH_TEXT = {
    ask: {
        title: "Ask a question",
        label: "Your question",
        help: "For example: <em>What is a free variable?</em> or <em>Can a one-to-one transformation miss some outputs?</em>",
        heading: "Where the notes answer this",
    },
    similar: {
        title: "Find a similar example",
        label: "The problem you are working on",
        help: "Paste or type it, for example: <em>Find the matrix of \\(T(x, y) = (x + 2y, x - y)\\).</em>",
        heading: "Examples like your problem",
        open: "Open the example (with its solution)",
    },
};

export function setMode(mode, payload) {
    if (!SEARCH_TEXT[mode] && !MODES[mode]) mode = "ask";
    const radio = document.querySelector(`input[name="mode"][value="${mode}"]`);
    if (radio) radio.checked = true;
    saveState({ mode });
    const body = $("pane-body");
    body.textContent = "";
    say("");
    $("pane-title").textContent = SEARCH_TEXT[mode] ? SEARCH_TEXT[mode].title : MODES[mode].title;
    if (SEARCH_TEXT[mode]) searchPane(body, mode, payload);
    else MODES[mode].render(body, app, payload || {});
    typeset(body);
}
app.setMode = setMode;

function searchPane(body, job, payload) {
    const text = SEARCH_TEXT[job];
    const state = loadState();
    const form = el("form", { class: "query-form", novalidate: true });
    const qid = `q-${job}`;
    form.append(
        el("label", { for: qid, class: "field-label" }, text.label),
        el("p", { id: `${qid}-help`, class: "help", html: text.help }),
    );
    const area = el("textarea", { id: qid, rows: "3", "aria-describedby": `${qid}-help ${qid}-enter`, autocomplete: "off" });
    area.value = (payload && payload.query) || state[`query_${job}`] || "";
    form.append(area);
    const only = el("input", { type: "checkbox", id: `${qid}-only` });
    const onlyRow = el("label", { class: "toggle small-text", hidden: !app.ctx.sec }, only, " Only the section I am reading");
    const go = el("button", { type: "submit", class: "primary" }, "Search");
    form.append(el("div", { class: "actions" }, go, el("span", { id: `${qid}-enter`, class: "help" }, "Enter searches; Shift+Enter starts a new line.")), onlyRow);
    const results = el("section", { class: "results", "aria-labelledby": `${qid}-results`, hidden: true },
        el("h3", { id: `${qid}-results`, class: "results-heading" }, text.heading),
        el("p", { class: "weak", hidden: true }),
        el("ol", { class: "list" }));
    // Under an answer, the worked examples closest to the question.
    const also = el("section", { class: "results also", "aria-labelledby": `${qid}-also`, hidden: true },
        el("h3", { id: `${qid}-also`, class: "results-heading" }, "Worked examples on this"),
        el("ol", { class: "list" }));
    body.append(form, results);
    if (job === "ask") body.append(also);
    area.addEventListener("focus", warmUp, { once: true });
    area.addEventListener("input", () => saveState({ [`query_${job}`]: area.value }));
    area.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    const opts = Object.assign({}, payload && payload.opts);
    let running = false;
    const run = async () => {
        const q = area.value.trim();
        if (!q) {
            say(job === "ask" ? "Type a question first." : "Paste or type a problem first.");
            area.focus();
            return;
        }
        if (running) return;
        running = true;
        go.disabled = true;
        saveState({ [`query_${job}`]: area.value });
        const o = Object.assign({ section: app.ctx.sec, onlySection: only.checked }, opts);
        try {
            also.hidden = true;
            let shown = null;
            await find(job, q, o, async (res, info) => {
                await renderResults(results, job, res, info);
                shown = { job, ids: res.results.map((r) => r.unit.id), weak: res.weak, later: res.later.slice(0, 1) };
                saveState({ shown });
            });
            if (job === "ask" && !opts.kinds && shown && !shown.weak) {
                await find("similar", q, Object.assign({}, o, { kinds: null }), async (res, info) => {
                    if (!info.final || info.wordsOnly) return;
                    const units = res.results.filter((r) => r.meaning >= EXAMPLES_UNDER_ANSWER).map((r) => r.unit);
                    await showExamples(units);
                    saveState({ shown: Object.assign(shown, { examples: units.map((u) => u.id) }) });
                }, 2);
            }
        } catch (error) {
            console.error(error);
            say("Something went wrong with the search. Reload the page and try again.");
        } finally {
            running = false;
            go.disabled = false;
        }
    };
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        run();
    });
    // Run a request that came from the book (a selection or the section
    // bar), or bring back what was shown before the page changed.
    async function showExamples(units) {
        also.hidden = !units.length;
        if (units.length) await showCards(also.querySelector(".list"), units, { openLabel: SEARCH_TEXT.similar.open, actions: (u) => resultActions(u) });
    }
    if (payload && payload.run) run();
    else if (state.shown && state.shown.job === job) {
        const units = state.shown.ids.map((id) => app.byId.get(id)).filter(Boolean);
        if (units.length) renderResults(results, job, { results: units.map((unit) => ({ unit })), weak: state.shown.weak, later: state.shown.later || [] }, { final: true, restored: true });
        if (job === "ask" && state.shown.examples) showExamples(state.shown.examples.map((id) => app.byId.get(id)).filter(Boolean));
    }
}

async function renderResults(section, job, res, info) {
    const units = res.results.map((r) => r.unit);
    weakGate(section, job, res.weak, res.later, SEARCH_TEXT[job].heading);
    section.hidden = false;
    await showCards(section.querySelector(".list"), units, {
        openLabel: SEARCH_TEXT[job] && SEARCH_TEXT[job].open,
        actions: (u) => resultActions(u),
    });
    if (info.restored) return;
    const n = units.length;
    let note = res.weak ? `No close match: ${n} related ${n === 1 ? "section is" : "sections are"} folded away` : `${n} ${n === 1 ? "result" : "results"}`;
    if (!info.final) note += ". Matching words for now; the search by meaning is getting ready (the first time only)…";
    else if (info.refined) note += ", now ranked by meaning";
    else if (info.wordsOnly) note += " (matching words only: the search by meaning could not start on this device)";
    say(note + ".");
}
app.renderResults = renderResults;

// Extra buttons on a result card.
function resultActions(u) {
    const out = [];
    if (u.kind === "theorem" && app.proofOf.has(u.id)) {
        const b = el("button", { type: "button", class: "small" }, "Why is this true?");
        b.addEventListener("click", async (event) => {
            const art = event.target.closest("article");
            if (art.nextElementSibling && art.nextElementSibling.classList.contains("inline-proof")) return;
            const box = el("div", { class: "inline-proof" }, card(app.proofOf.get(u.id)));
            art.after(box);
            await typeset(box);
            fitPreviews(box);
            const head = box.querySelector("h3");
            head.setAttribute("tabindex", "-1");
            head.focus();
        });
        out.push(b);
    }
    if (["definition", "theorem", "remark"].includes(u.kind) && app.content.graph.nodes[u.id]) {
        const b = el("button", { type: "button", class: "small" }, "How it connects");
        b.addEventListener("click", () => setMode("connect", { node: u.id }));
        out.push(b);
    }
    if (u.kind === "example" && PRACTICE_FOR[u.id]) {
        const b = el("button", { type: "button", class: "small" }, "Practice one like this");
        b.addEventListener("click", () => setMode("quiz", { practice: PRACTICE_FOR[u.id] }));
        out.push(b);
    }
    return out;
}
app.resultActions = resultActions;

// ---------------------------------------------------- the book's context

function setContext(page, title) {
    app.ctx.page = page || "";
    app.ctx.sec = (page || "").replace(/\.html$/, "");
    const unit = app.index && app.index.units.find((u) => u.sec === app.ctx.sec);
    // The section's name as the notes write it (with its math), else the page's.
    app.ctx.title = unit ? unit.section : (title || "");
    $("context").hidden = !unit;
    if (unit) {
        $("context-name").textContent = unit.section;
        typeset($("context-name"));
    }
}

// A request from the book: a selected passage, or the section bar.
function askAbout({ how, text, blockId }) {
    const block = blockId ? app.byId.get(blockId) : null;
    const words = String(text || "").replace(/\s+/g, " ").trim().slice(0, 400).replace(/[\s.]+$/, "");
    const query = [words, block && block.title && !words.includes(block.title) ? block.title : ""].filter(Boolean).join(". ") ||
        (block ? block.text.slice(0, 400) : plain(app.ctx.title));
    const exclude = block ? [block.id] : [];
    if (how === "explain") {
        setMode("ask", { query, run: true, opts: { exclude } });
    } else if (how === "why") {
        setMode("ask", { query, run: true, opts: { kinds: JOBS.why } });
        if (block && app.proofOf.has(block.id)) say("The proof of this result is among the results below.");
    } else if (how === "theorem") {
        setMode("ask", { query: query || plain(app.ctx.title), run: true, opts: { kinds: ["theorem"], exclude } });
    } else if (how === "geometric") {
        setMode("visualize", { query, run: true, block });
    }
}
app.askAbout = askAbout;

// ------------------------------------------------------------- settings

function followTheme() {
    const root = document.documentElement;
    let parentRoot = null;
    try { parentRoot = inPanel ? window.parent.document.documentElement : null; } catch (e) { parentRoot = null; }
    if (!parentRoot) {
        root.classList.add("follow-system");
        return;
    }
    const sync = () => root.classList.toggle("dark", parentRoot.classList.contains("dark-mode"));
    sync();
    new MutationObserver(sync).observe(parentRoot, { attributes: true, attributeFilter: ["class"] });
}

function setUpSettings() {
    const s = settings.load();
    const style = document.querySelector(`input[name="style"][value="${s.style}"]`);
    if (style) style.checked = true;
    const depth = document.querySelector(`input[name="depth"][value="${s.depth}"]`);
    if (depth) depth.checked = true;
    $("focus-mode").checked = !!s.focus;
    $("speak").checked = !!s.speak;
    document.querySelectorAll('input[name="style"]').forEach((r) => r.addEventListener("change", () => {
        settings.set("style", r.value);
        say(r.value === "any" ? "Results will not favor any kind of explanation." : `From your next search, ${r.value} explanations move up in the results.`);
    }));
    document.querySelectorAll('input[name="depth"]').forEach((r) => r.addEventListener("change", () => {
        settings.set("depth", r.value);
        document.querySelectorAll(".preview").forEach((p) => {
            p.classList.remove("depth-brief", "depth-standard", "depth-full");
            p.classList.add(`depth-${r.value}`);
        });
        fitPreviews(document);
    }));
    $("focus-mode").addEventListener("change", (event) => {
        settings.set("focus", event.target.checked);
        if (inPanel) window.parent.postMessage({ source: "m53-companion", action: "focus-mode", on: event.target.checked }, location.origin);
    });
    $("speak").addEventListener("change", (event) => {
        settings.set("speak", event.target.checked);
        say(event.target.checked ? "Results get a Read aloud button from your next search." : "");
    });
    if ("speechSynthesis" in window) {
        pickVoice();
        if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice);
    }
}

// --------------------------------------------------------------- messages

window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || !event.data || event.data.source !== "m53-launcher") return;
    const d = event.data;
    if (d.action === "focus") {
        // On a touch screen (d.keyboard === false) focus goes to the modes,
        // not to a text box: opening the companion should not bring up the
        // keyboard over it.
        const target = d.keyboard === false ? null : document.querySelector("#pane-body textarea, #pane-body input, #pane-body select");
        (target || document.querySelector('input[name="mode"]:checked')).focus();
    } else if (d.action === "context") {
        setContext(d.page, d.title);
    } else if (d.action === "ask-about") {
        askAbout(d);
    } else if (d.action === "settings-changed") {
        $("focus-mode").checked = !!settings.load().focus;
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && inPanel) {
        window.parent.postMessage({ source: "m53-companion", action: "close" }, location.origin);
    }
});

// ------------------------------------------------------------------ start

(async function start() {
    followTheme();
    if (!inPanel) {
        $("page-title").classList.remove("sr-only");
        $("standalone-back").hidden = false;
    }
    setUpSettings();
    try {
        await loadData();
    } catch (error) {
        console.error(error);
        say("The companion's data could not be loaded.");
        return;
    }
    document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener("change", () => setMode(r.value)));
    document.querySelectorAll("#context [data-how]").forEach((b) => b.addEventListener("click", () => {
        askAbout({ how: b.dataset.how, text: plain(app.ctx.title) });
    }));
    if (params.get("page")) setContext(params.get("page"), params.get("title") || "");
    setMode(loadState().mode || "ask");
    if (inPanel) {
        // A tap into a text box is told to the book's page: on a phone the
        // sheet then takes the full height, above the keyboard.  (Focus set
        // by the companion itself, with no tap before it, is not told.)
        let tapped = 0;
        document.addEventListener("pointerdown", () => { tapped = Date.now(); }, true);
        document.addEventListener("focusin", (event) => {
            const t = event.target;
            const text = t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && (!t.type || t.type === "text")));
            if (text && !t.readOnly && Date.now() - tapped < 800) window.parent.postMessage({ source: "m53-companion", action: "typing" }, location.origin);
        });
        window.parent.postMessage({ source: "m53-companion", action: "ready" }, location.origin);
    }
})();
