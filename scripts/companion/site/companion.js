// The companion page: the two boxes, the model, the results.
// See scripts/COMPANION.md.  The ranking lives in core.js.

import { MODEL, JOBS, Keywords, search, queryText, fromBase64 } from "./core.js";

const $ = (id) => document.getElementById(id);
const form = $("form"), query = $("query"), go = $("go"), statusLine = $("status");
const progressWrap = $("progress-wrap"), progress = $("progress");
const results = $("results"), heading = $("results-heading"), weakLine = $("weak"), list = $("list");
const inPanel = window.parent !== window;
const STATE = "m53-companion-state";
const HOW_MANY = 3;

const TEXT = {
    ask: {
        label: "Your question",
        help: "For example: <em>What is a free variable?</em> or <em>Can a system have exactly two solutions?</em>",
        heading: "Where the notes answer this",
        open: "Open in the notes",
    },
    similar: {
        label: "The problem you are working on",
        help: "Paste or type it, for example: <em>Solve x1 &minus; 2x2 = &minus;1, &minus;x1 + 3x2 = 3.</em>",
        heading: "Examples like your problem",
        open: "Open the example (with its solution)",
    },
};
const KIND_NAMES = { example: "Example", definition: "Definition", theorem: "Theorem", remark: "Remark", proof: "Proof", passage: "From the text" };

let index = null;        // { units, vectors }
let keywords = null;
let extractor = null;    // the model, once loaded
let modelFailed = false;
let modelPromise = null;
let scopeText = "the notes";

// [1, 2] -> "Chapters 1 and 2", [1, 2, 3] -> "Chapters 1–3", [6, 7, 10] -> "Chapters 6, 7 and 10"
function chapterList(list) {
    const n = list.map(Number).sort((a, b) => a - b);
    if (n.length === 1) return `Chapter ${n[0]}`;
    const run = n.every((c, i) => i === 0 || c === n[i - 1] + 1);
    if (run && n.length > 2) return `Chapters ${n[0]}\u2013${n[n.length - 1]}`;
    return `Chapters ${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

// ------------------------------------------------------------- the page

function job() {
    return form.querySelector('input[name="job"]:checked').value;
}

function setJob(j) {
    form.querySelector(`input[name="job"][value="${j}"]`).checked = true;
    $("query-label").textContent = TEXT[j].label;
    $("query-help").innerHTML = TEXT[j].help;
}

function say(text) {
    statusLine.textContent = text;
}

function saveState(extra) {
    try {
        const old = JSON.parse(sessionStorage.getItem(STATE) || "{}");
        const state = Object.assign(old, { job: job() }, extra || {});
        state[`query_${job()}`] = query.value;
        sessionStorage.setItem(STATE, JSON.stringify(state));
    } catch (e) { /* private mode: no memory, that is fine */ }
}

function loadState() {
    try { return JSON.parse(sessionStorage.getItem(STATE) || "{}"); } catch (e) { return {}; }
}

// Follow the book's light or dark mode when shown beside it.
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

// ------------------------------------------------------------ the index

async function loadIndex() {
    const response = await fetch("index.json");
    if (!response.ok) throw new Error(`index.json: ${response.status}`);
    const data = await response.json();
    index = {
        later: data.later || [],
        units: data.units,
        vectors: data.units.map((u) => fromBase64(u.v)),
        dtype: data.dtype || "q8",
        transformers: data.transformers,
    };
    keywords = new Keywords(data.units);
    const chapters = data.chapters || [];
    scopeText = chapters.length ? chapterList(chapters) : "the notes";
    $("scope").textContent = `Searches ${scopeText} of the notes (a prototype: more chapters to come).`;
    $("macros").textContent = data.macros || "";
    return index;
}

// ------------------------------------------------------------ the model

function loadModel() {
    if (modelPromise) return modelPromise;
    modelPromise = (async () => {
        if (typeof WebAssembly !== "object") throw new Error("no WebAssembly");
        const here = new URL(".", import.meta.url);
        // transformers.js from the CDN, at the version the index was built
        // with; the model and the WebAssembly come from this site.
        const { pipeline, env } = await import(index.transformers);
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
            progress.value = pct;
            if (total > 5e6) progressWrap.hidden = false;
            say(`Getting the search ready (the first time only): ${pct}%`);
        };
        extractor = await pipeline("feature-extraction", MODEL, {
            dtype: index.dtype, device: "wasm", progress_callback: onProgress,
        });
        progressWrap.hidden = true;
        return extractor;
    })().catch((error) => {
        console.warn("search companion: the model could not start; matching words only.", error);
        modelFailed = true;
        progressWrap.hidden = true;
        return null;
    });
    return modelPromise;
}

async function embed(j, q) {
    if (!extractor) return null;
    const out = await extractor(queryText(j, q), { pooling: "cls", normalize: true });
    return Float32Array.from(out.data);
}

// ------------------------------------------------------------- results

function where(u) {
    if (u.kind === "passage") return u.section && u.label !== u.section ? `Section ${u.section}` : "";
    return u.where ? `In ${u.where}` : "";
}

function titleOf(u) {
    if (u.kind === "passage") return { kind: KIND_NAMES.passage, rest: u.label };
    return { kind: u.label || KIND_NAMES[u.kind], rest: u.title || "" };
}

function weakMessage(j, later) {
    if (later && later.length) {
        const where = chapterList(later[0].chapters);
        const those = /^Chapters/.test(scopeText) ? "those chapters" : "that chapter";
        return (j === "ask" ? "This looks like a question about" : "This problem looks like it is about") +
            ` a topic of ${where} (\u201c${later[0].term}\u201d). The search covers ${scopeText} only for now. ` +
            (j === "ask" ? `The nearest parts of ${those}:` : `The nearest examples in ${those}:`);
    }
    return j === "ask"
        ? `Nothing in ${scopeText} answers this closely. These are the nearest parts of the notes:`
        : `No example in ${scopeText} is close to this problem. These are the nearest ones:`;
}

function render(j, found, weak, later) {
    list.textContent = "";
    heading.textContent = TEXT[j].heading;
    weakLine.hidden = !weak;
    weakLine.textContent = weak ? weakMessage(j, later) : "";
    found.forEach((u, n) => {
        const li = document.createElement("li");
        li.className = `result kind-${u.kind}`;
        const art = document.createElement("article");
        art.setAttribute("aria-labelledby", `r${n}-title`);

        const h = document.createElement("h3");
        h.id = `r${n}-title`;
        h.className = "math";   // titles can hold math, as in "Vectors in \\(\\R^n\\)"
        const t = titleOf(u);
        const kind = document.createElement("span");
        kind.className = "kind";
        kind.textContent = t.kind;
        h.appendChild(kind);
        if (t.rest) h.appendChild(document.createTextNode(` ${t.rest}`));
        art.appendChild(h);

        const w = where(u);
        if (w) {
            const p = document.createElement("p");
            p.className = "where math";
            p.textContent = w;
            art.appendChild(p);
        }

        const preview = document.createElement("div");
        preview.className = "preview math";
        preview.id = `r${n}-preview`;
        preview.innerHTML = u.html;   // built from the book's own pages at build time
        art.appendChild(preview);

        const actions = document.createElement("div");
        actions.className = "result-actions";
        const more = document.createElement("button");
        more.type = "button";
        more.className = "more";
        more.hidden = true;
        more.textContent = "Show all";
        more.setAttribute("aria-expanded", "false");
        more.setAttribute("aria-controls", preview.id);
        more.addEventListener("click", () => {
            const open = preview.classList.toggle("open");
            more.textContent = open ? "Show less" : "Show all";
            more.setAttribute("aria-expanded", String(open));
        });
        actions.appendChild(more);

        const a = document.createElement("a");
        a.className = "open-link";
        a.href = `../${u.page}#${u.id}`;
        a.textContent = TEXT[j].open;
        a.setAttribute("aria-describedby", h.id);
        a.addEventListener("click", (event) => {
            if (!inPanel || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            window.parent.postMessage({ source: "m53-companion", action: "open", page: u.page, id: u.id }, location.origin);
        });
        actions.appendChild(a);
        art.appendChild(actions);
        li.appendChild(art);
        list.appendChild(li);
    });
    results.hidden = false;
    typeset().then(() => {
        list.querySelectorAll(".preview").forEach((p) => {
            const clipped = p.scrollHeight > p.clientHeight + 4;
            p.classList.toggle("clipped", clipped);
            p.parentElement.querySelector(".more").hidden = !clipped;
        });
    });
}

let macrosDone = false;
async function typeset() {
    if (!window.MathJax || !window.MathJax.startup) {
        await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    }
    if (!window.MathJax || !window.MathJax.startup) return;
    await window.MathJax.startup.promise;
    if (!macrosDone) {
        await window.MathJax.typesetPromise([$("macros")]);
        macrosDone = true;
    }
    await window.MathJax.typesetPromise([list]);
    // The where-lines and titles are typeset too (class "math").
}

// ------------------------------------------------------------- search

let busy = false;
async function run() {
    const q = query.value.trim();
    const j = job();
    if (!q) {
        say(j === "ask" ? "Type a question first." : "Paste or type a problem first.");
        query.focus();
        return;
    }
    if (busy) return;
    busy = true;
    go.disabled = true;
    try {
        if (!extractor && !modelFailed) {
            say("Getting the search ready…");
            await loadModel();
        }
        say("Searching…");
        const qvec = await embed(j, q);
        const { results: found, weak, later } = search(index, keywords, j, q, qvec, HOW_MANY);
        const units = found.map((r) => r.unit);
        const laterShown = later.slice(0, 1).map((e) => ({ term: e.term, chapters: e.chapters }));
        render(j, units, weak, laterShown);
        const how = modelFailed ? " (matching words only: the search by meaning could not start on this device)" : "";
        say(`${units.length} ${units.length === 1 ? "result" : "results"}${weak ? ", none of them close" : ""}${how}.`);
        saveState({ shown: { job: j, ids: units.map((u) => u.id), weak, later: laterShown } });
    } catch (error) {
        console.error(error);
        say("Something went wrong with the search. Reload the page and try again.");
    } finally {
        busy = false;
        go.disabled = false;
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    run();
});
query.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        run();
    }
});
form.querySelectorAll('input[name="job"]').forEach((radio) => {
    radio.addEventListener("change", () => {
        const state = loadState();
        setJob(job());
        query.value = state[`query_${job()}`] || "";
        results.hidden = true;
        say("");
        saveState();
    });
});
query.addEventListener("input", () => saveState());
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && inPanel) {
        window.parent.postMessage({ source: "m53-companion", action: "close" }, location.origin);
    }
});
window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || !event.data || event.data.source !== "m53-launcher") return;
    if (event.data.action === "focus") query.focus();
});

// ---------------------------------------------------------------- start

(async function start() {
    followTheme();
    if (!inPanel) {
        $("page-title").classList.remove("sr-only");
        $("standalone-back").hidden = false;
    }
    const state = loadState();
    setJob(state.job && JOBS[state.job] ? state.job : "ask");
    query.value = state[`query_${job()}`] || "";
    try {
        await loadIndex();
    } catch (error) {
        console.error(error);
        say("The search index could not be loaded.");
        go.disabled = true;
        return;
    }
    // Bring back what was shown before the page changed.
    const shown = state.shown;
    if (shown && shown.job === job() && Array.isArray(shown.ids)) {
        const byId = new Map(index.units.map((u) => [u.id, u]));
        const units = shown.ids.map((id) => byId.get(id)).filter(Boolean);
        if (units.length) render(shown.job, units, shown.weak, shown.later);
    }
    // Start loading the model now, so that the first search is quick.
    loadModel().then(() => {
        if (!busy) say(modelFailed ? "Ready (matching words only on this device)." : "");
    });
})();
