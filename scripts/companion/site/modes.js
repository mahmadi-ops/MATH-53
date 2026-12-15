// The modes of the companion other than the two searches: hints, tests,
// pictures, connections, checks, prerequisites and the study history.
// Each mode is { title, render(body, app, payload) }; `app` (companion.js)
// supplies search, cards, typesetting, the engine (app.E) and the history.
// See scripts/COMPANION.md.

import { predictExploreExplain } from "./explore.js";
import { matrixEditor } from "./editor.js";
import { masteryMap, evidenceText, ago, STATES } from "./mastery.js";
import { presentChoices } from "./shuffle.js";
import { CONSTRUCT, checkConstruction, kindOf } from "./construct.js";
import { hasFigure, renderFigure } from "./figures.js";
import { untex, verdictParts, ROUNDED, ROUNDED_NOTE } from "./core.js";

// An example of the notes, and the kind of practice problem like it.
export const PRACTICE_FOR = {
    // Chapter 1
    "eg-row-operations": "rref", "eg-row-equivalence-test": "rref", "eg-identifying-pivots": "rref",
    "eg-parametric-solution": "solve", "eg-augmented-matrix": "solve", "eg-unique-solution": "solve",
    "eg-no-solution-rr": "solve", "eg-inconsistent-configurations": "solve", "eg-infinitely-many-rr": "solve",
    "eg-interpolation-quadratic": "solve", "eg-interpolation-cubic": "solve", "eg-heat-plate": "solve",
    // Chapter 2
    "eg-vector-form": "span", "eg-span-plane": "span", "eg-span-adding-vector": "span", "eg-same-span-more-ways": "span",
    "eg-span-parameter": "span", "eg-express-as-combination": "span",
    "eg-independence-by-definition": "independence", "eg-one-check-enough": "independence",
    "eg-homogeneous-basic": "solve", "eg-basic-solutions": "solve", "eg-structure-comparison": "solve",
    "eg-compatible-right-hand-sides": "solve",
    // Chapter 3
    "eg-matrix-transformation": "matrix-of-T",
    "eg-matrix-of-linear-transformation": "matrix-of-T",
    "eg-transformation-from-values": "matrix-of-T",
    "eg-transformation-by-multiplication": "image",
    "eg-attainable-outputs": "in-range",
    "eg-recovering-the-input": "in-range",
    "eg-surjective-geometric": "in-range",
    "eg-not-surjective-geometric": "in-range",
    "eg-linear-or-not": "linear-or-not",
    "eg-not-a-matrix-transformation": "linear-or-not",
    "eg-incomplete-linearity-test": "linear-or-not",
    "eg-which-are-injections": "one-to-one-onto",
    "eg-injective-geometric": "one-to-one-onto",
    "eg-not-injective-geometric": "one-to-one-onto",
    "eg-surjection-simple": "one-to-one-onto",
    "eg-which-are-surjections": "one-to-one-onto",
    "eg-neither-injective-nor-surjective": "one-to-one-onto",
    "eg-projection-xy-plane": "one-to-one-onto",
    "eg-both-injective-and-surjective": "one-to-one-onto",
    "eg-rotation-quarter-turn": "special",
    "eg-half-turn-twice": "special",
    "eg-reflection-y-mx": "special",
    "eg-reflection-x-axis": "special",
    "eg-reflection-origin": "special",
    "eg-projection-x-axis": "special",
    "eg-vertical-shear": "special",
    "eg-horizontal-shear": "special",
    // Chapter 4
    "eg-product-by-columns": "product", "eg-single-entry": "product", "eg-ab-exists-ba-does-not": "product", "eg-ab-not-ba": "product",
    "eg-no-inverse": "inverse", "eg-inversion-algorithm-2x2": "inverse", "eg-ab-equals-i": "inverse",
    "eg-inversion-algorithm-3x3": "inverse", "eg-solve-with-inverse": "inverse", "eg-product-of-elementary": "inverse",
    "eg-not-invertible-by-columns": "inverse",
    // Chapter 5
    "eg-rank-column-space": "bases", "eg-null-space": "bases", "eg-null-space-and-kernel": "bases", "eg-rank-nullity": "bases",
    // Chapter 6
    "eg-minor-cofactor": "determinant", "eg-cofactor-expansion": "determinant", "eg-four-by-four-det": "determinant",
    "eg-row-ops-on-determinant": "determinant", "eg-det-by-row-reduction": "determinant", "eg-volume-scaling": "determinant",
    "eg-det-scalar-multiple": "det-rules", "eg-det-big-expression": "det-rules",
    // Chapter 7
    "eg-coordinates-two-bases": "coordinates", "eg-change-of-basis": "change-of-basis", "eg-change-of-basis-three-ways": "change-of-basis",
    // Chapter 8
    "eg-eigenvector-check": "eigenvalues", "eg-characteristic-polynomial": "eigenvalues", "eg-repeated-eigenvalue": "eigenvalues",
    "eg-three-distinct-eigenvalues": "eigenvalues", "eg-finding-eigenvectors": "diagonalize", "eg-power-motivation": "diagonalize",
    // Chapter 9
    "eg-alice-lunch": "steady-state", "eg-regular": "steady-state", "eg-steady-state-alice": "steady-state", "eg-truck-rental": "steady-state",
    // Chapter 10
    "eg-projecting-onto-line-r3": "projection", "eg-projecting-onto-plane": "projection", "eg-distance-point-plane": "projection",
    "eg-gram-schmidt-3d-picture": "gram-schmidt", "eg-gram-schmidt-r3": "gram-schmidt", "eg-gram-schmidt-r4": "gram-schmidt",
    "eg-least-squares-normal-equations": "least-squares", "eg-least-squares-second": "least-squares",
    "eg-least-squares-line-four-points": "least-squares",
};

const HINT_WAIT = 300;   // seconds between the two hints

// The chapter of the section being read (from its number, "3.2 ..."), or 0.
function currentChapter(app) {
    const u = app.index.units.find((x) => x.sec === app.ctx.sec);
    const m = u && /^(\d+)\./.exec(u.section || "");
    return m ? Number(m[1]) : 0;
}
// Names with math, for the places MathJax cannot go (menus, aria-labels).
const plainTitle = (t) => untex(t);
const HINTS = "m53-companion-hints";

const pad = (n) => String(n).padStart(2, "0");
function hashText(s) {
    let h = 2166136261;
    for (const c of s.replace(/\s+/g, " ").trim().toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0).toString(36);
}
function readJSON(key, store = localStorage) {
    try { return JSON.parse(store.getItem(key) || "{}") || {}; } catch (e) { return {}; }
}
function writeJSON(key, value, store = localStorage) {
    try { store.setItem(key, JSON.stringify(value)); } catch (e) {}
}

// A labelled field.  kind: "textarea" | "input"
// The label may have mathematics in \\( \\): it is typeset with the form it
// is in, and the field's name for screen readers is the same in plain text.
function field(app, id, label, help, kind = "textarea", rows = 2) {
    const { el } = app;
    const box = el("div", { class: "field" });
    box.append(el("label", { for: id, class: "field-label math names" }, label));
    if (help) box.append(el("p", { id: `${id}-help`, class: "help", html: help }));
    const named = label.includes("\\(") ? untex(label) : null;
    const input = kind === "textarea"
        ? el("textarea", { id, rows: String(rows), autocomplete: "off", spellcheck: "false", "aria-label": named, "aria-describedby": help ? `${id}-help` : null })
        : el("input", { id, type: "text", autocomplete: "off", spellcheck: "false", "aria-label": named, "aria-describedby": help ? `${id}-help` : null });
    box.append(input);
    return [box, input];
}

const MATRIX_HELP = "Rows separated by <kbd>;</kbd> or new lines, entries by spaces or commas; fractions like <kbd>3/4</kbd>; a bar <kbd>|</kbd> before the last column of an augmented matrix. Example: <kbd>[1 2 | 3; 0 1 | 4]</kbd>";

// Wait for the final (meaning-ranked) search result.
async function findFinal(app, job, query, opts, howMany = 3) {
    let final = null;
    await app.find(job, query, opts, (res, info) => { if (info.final) final = res; }, howMany);
    return final;
}

// ok: true (right), false (wrong), "format" (the input could not be read),
// "problem" (the problem itself cannot be checked as given, or the companion
// failed) or "info" (nothing to check: a result shown on request, or no
// answer).  Only true shows a check mark.
const NEUTRAL = ["format", "problem", "info"];

// A multiple-choice verdict with its authored feedback, in one paragraph
// when the feedback begins with "Right" or "Not quite" (core.js).
export function verdictLine(app, right, text, word = null) {
    const { el } = app;
    const v = verdictParts(right, text, word);
    if (!v.merged) return [el("p", { class: `verdict ${right ? "good" : "bad"}` }, v.head), el("p", { class: "math" }, v.rest)];
    return [el("p", { class: "verdict-line math" }, el("span", { class: `verdict ${right ? "good" : "bad"}` }, v.head), v.rest)];
}
// The right choice's feedback, shown on request after a wrong answer.
export function revealedLine(app, text) {
    const { el } = app;
    const v = verdictParts(true, text, "The right answer", false);
    return el("p", { class: "verdict-line revealed math" }, el("strong", {}, v.head), v.merged ? v.rest : ": " + v.rest);
}
function outcome(app, ok, title, lines) {
    const { el } = app;
    const state = NEUTRAL.includes(ok) ? ok : ok === true ? "good" : "bad";
    const box = el("div", { class: `outcome ${state}`, tabindex: "-1" });
    box.append(el("h3", { class: "math" }, (state === "good" ? "\u2713 " : state === "bad" ? "\u2717 " : "") + title));
    for (const line of lines || []) box.append(el("p", { class: "math" }, line));
    return box;
}

async function show(app, container, node, focus = true) {
    container.textContent = "";
    container.append(node);
    await app.typeset(container);
    if (focus && node.focus) node.focus();
}

// ======================================================================
//                                 hints
// ======================================================================

const hint = {
    title: "Give me a hint",
    render(body, app, payload) {
        const { el } = app;
        // ?wait=SECONDS shortens the reflection for testing, on a local copy only.
        const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
        const wait = local && app.params.has("wait") ? Number(app.params.get("wait")) : HINT_WAIT;
        const form = el("form", { class: "query-form", novalidate: true });
        const [box, area] = field(app, "hint-q", "The problem you are working on",
            "The companion finds the worked example closest to your problem and gives two hints, one at a time, with five minutes to think between them. The worked example comes after the hints.", "textarea", 3);
        area.value = payload.query || app.loadState().query_hint || "";
        area.addEventListener("focus", app.warmUp, { once: true });
        area.addEventListener("input", () => app.saveState({ query_hint: area.value }));
        const go = el("button", { type: "submit", class: "primary" }, "Get a hint");
        form.append(box, el("div", { class: "actions" }, go));
        const out = el("section", { class: "hint-area", "aria-label": "Hints" });
        body.append(form, out);

        let timer = null;
        // `asked`: the student pressed the button (move the focus to the hint);
        // otherwise hints already given for this problem are shown again.
        const run = async (asked = true) => {
            const q = area.value.trim();
            if (!q) { app.say("Paste or type your problem first."); area.focus(); return; }
            go.disabled = true;
            app.say("Looking for the closest worked example…");
            try {
                const res = await findFinal(app, "similar", q, { section: app.ctx.sec }, 1);
                const best = res && res.results[0] && res.results[0].unit;
                if (!best) { app.say("No example was found."); return; }
                const key = hashText(q);
                const all = readJSON(HINTS);
                // Not close to any worked example (December 14, 2026): no
                // hints by default, since hints from an unrelated example would
                // mislead; the nearest example's hints only if asked for.
                if (res.weak && !(all[key] && all[key].example === best.id) && !run.anyway) {
                    clearInterval(timer);
                    out.textContent = "";
                    const anyway = el("button", { type: "button", class: "small" }, "Show hints from the nearest example anyway");
                    anyway.addEventListener("click", () => { run.anyway = true; run(true).finally(() => { run.anyway = false; }); });
                    out.append(el("h3", { class: "results-heading", tabindex: "-1" }, "No close example in the notes"),
                        el("p", { class: "weak" }, `Your problem is not close to any worked example in ${app.scopeText}, so hints from one of them would probably not fit it. The companion gives the hints written for the notes; it does not make up hints of its own.`),
                        el("div", { class: "actions" }, anyway));
                    if (asked) out.querySelector("h3").focus();
                    app.say("No close example in the notes.");
                    return;
                }
                const st = all[key] && all[key].example === best.id ? all[key] : { example: best.id, t1: Date.now(), shown: 1 };
                all[key] = st;
                writeJSON(HINTS, all);
                app.study.recordHint(best.id, 1);
                await draw(res, best, st, key, asked);
            } finally {
                go.disabled = false;
            }
        };

        const hintsFor = (u) => {
            const authored = app.content.hints[u.id];
            if (authored) return authored;
            const ideas = (u.refs || []).map((id) => app.byId.get(id)).filter((r) => r && ["definition", "theorem", "remark"].includes(r.kind));
            const h1 = ideas.length
                ? `Start from these ideas: ${ideas.slice(0, 3).map((r) => `${r.label} (${r.title})`).join("; ")}. Write down what the problem gives you and what it asks for.`
                : `Write down what the problem gives you and what it asks for. The method you need is in ${u.where || u.section}.`;
            const h2 = `A worked example in ${u.where || u.section} is close to your problem. Read only its statement and compare it with yours: what is the same, and what is different? That tells you where to start.`;
            return [h1, h2];
        };

        async function draw(res, u, st, key, asked) {
            clearInterval(timer);
            out.textContent = "";
            const [h1, h2] = hintsFor(u);
            if (res.weak) out.append(el("p", { class: "weak" }, "Your problem is not very close to any worked example in " + app.scopeText + ", so these hints may not fit it."));
            out.append(el("div", { class: "hint-card", tabindex: "-1", id: "hint-1" }, el("h3", {}, "Hint 1"), el("p", { class: "math" }, h1)));
            const second = el("div", { class: "hint-slot" });
            out.append(second);
            await app.typeset(out);
            if (asked) out.querySelector("#hint-1").focus();

            const showSecond = async (focus = true) => {
                st.shown = 2;
                const all = readJSON(HINTS); all[key] = st; writeJSON(HINTS, all);
                app.study.recordHint(u.id, 2);
                second.textContent = "";
                const card2 = el("div", { class: "hint-card", tabindex: "-1" }, el("h3", {}, "Hint 2"), el("p", { class: "math" }, h2));
                const reveal = el("button", { type: "button", class: "small" }, "Show the worked example");
                reveal.addEventListener("click", async () => {
                    reveal.remove();
                    const list = el("ol", { class: "list" });
                    second.append(el("h3", { class: "results-heading" }, "The worked example"), list);
                    await app.showCards(list, [u], { openLabel: "Open the example (with its solution)", actions: (x) => app.resultActions(x) });
                    list.querySelector("h3").setAttribute("tabindex", "-1");
                    list.querySelector("h3").focus();
                });
                second.append(card2, el("div", { class: "actions" }, reveal));
                await app.typeset(second);
                if (focus) card2.focus();
            };
            if (st.shown >= 2) {
                await showSecond(asked);
                app.say("Both hints for this problem are shown.");
                return;
            }
            const countdown = el("p", { class: "countdown", role: "timer", "aria-live": "off" });
            const next = el("button", { type: "button", class: "small", disabled: true }, "Show hint 2");
            next.addEventListener("click", () => showSecond(true));
            second.append(el("div", { class: "reflect" }, el("p", {}, "Take time to try the first hint. The second hint opens after five minutes of thinking."), countdown, next));
            const tick = () => {
                const left = Math.max(0, Math.ceil(wait - (Date.now() - st.t1) / 1000));
                countdown.textContent = left > 0 ? `Hint 2 is ready in ${Math.floor(left / 60)}:${pad(left % 60)}.` : "Hint 2 is ready.";
                if (left === 0) {
                    clearInterval(timer);
                    next.disabled = false;
                    app.say("Hint 2 is ready.");
                }
            };
            tick();
            if (next.disabled) {
                app.say("Here is hint 1. Hint 2 opens when the countdown below ends.");
                timer = setInterval(tick, 1000);
            }
        }

        form.addEventListener("submit", (e) => { e.preventDefault(); run(true); });
        area.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
        });
        if (payload.run) run(true);
        else if (area.value.trim() && readJSON(HINTS)[hashText(area.value)]) run(false);
    },
};

// ======================================================================
//                         test my understanding
// ======================================================================

const QUIZ_STATE = "m53-companion-quiz";
// Said beside every hint button of a question or a construction.
const HINT_NOTE = "A hint is free. What you answer after opening it is recorded as done with a hint: progress, but not yet shown on your own.";

const quiz = {
    title: "Test my understanding",
    render(body, app, payload) {
        const { el, E } = app;
        const tabs = el("fieldset", { class: "tabs" }, el("legend", { class: "sr-only" }, "Kind of practice"),
            el("label", {}, el("input", { type: "radio", name: "quiz-kind", value: "concept" }), " Concept questions"),
            el("label", {}, el("input", { type: "radio", name: "quiz-kind", value: "practice" }), " Practice problems"),
            el("label", {}, el("input", { type: "radio", name: "quiz-kind", value: "construct" }), " Counterexamples"),
            el("label", {}, el("input", { type: "radio", name: "quiz-kind", value: "example" }), " Construct an example"));
        const area = el("div", { class: "quiz-area" });
        body.append(tabs, area);
        // `given`: what the tab is opened with (a topic, a task); the tabs
        // themselves open with what the mode was given.
        const pickTab = (kind, given = payload) => {
            tabs.querySelector(`input[value="${kind}"]`).checked = true;
            area.textContent = "";
            if (kind === "concept") concept(app, area, given);
            else if (kind === "construct" || kind === "example") construct(app, area, given, kind === "example" ? "example" : "counterexample", pickTab);
            else practice(app, area, given);
        };
        tabs.querySelectorAll("input").forEach((r) => r.addEventListener("change", () => pickTab(r.value, {})));
        pickTab(payload.construct ? (kindOf(payload.construct) === "example" ? "example" : "construct") : payload.practice ? "practice" : "concept");
    },
};

function concept(app, area, payload) {
    const { el } = app;
    // Only the topics that have concept questions.
    const asked = new Set(app.content.quiz.map((q) => q.topic));
    const topics = app.content.topics.filter((t) => asked.has(t.key));
    if (!app.content.quiz.length) {
        area.append(el("p", {}, "There are no questions yet for the chapters searched."));
        return;
    }
    const chapters = [...new Set(topics.map((t) => t.chapter))].sort((a, b) => a - b);
    const sel = el("select", { id: "quiz-topic" }, el("option", { value: "" }, "All topics, every chapter"),
        ...chapters.map((c) => el("optgroup", { label: `Chapter ${c}` },
            el("option", { value: `ch:${c}` }, `All of Chapter ${c}`),
            ...topics.filter((t) => t.chapter === c).map((t) => el("option", { value: t.key }, untex(t.name))))));
    const here = topics.filter((t) => t.section === app.ctx.sec).map((t) => t.key);
    const chapterNow = currentChapter(app);
    sel.value = payload.topic && topics.some((t) => t.key === payload.topic) ? payload.topic : (chapters.includes(chapterNow) ? `ch:${chapterNow}` : "");
    area.append(el("div", { class: "field" }, el("label", { for: "quiz-topic", class: "field-label" }, "Topic"), sel));
    if (!payload.topic && here.length) area.append(el("p", { class: "help" }, "Questions on the section you are reading come first."));
    const qbox = el("div", { class: "question-box" });
    const score = el("p", { class: "score" });
    area.append(qbox, score);

    const state = readJSON(QUIZ_STATE, sessionStorage);
    state.asked = state.asked || [];
    state.right = state.right || 0;
    state.total = state.total || 0;
    const save = () => writeJSON(QUIZ_STATE, state, sessionStorage);
    // The first-attempt score of the session; right answers given with a
    // hint are part of it, and are counted beside it.
    const scoreText = () => `This session: ${state.right} of ${state.total} right at the first attempt${state.hinted ? ` (${state.hinted} with a hint)` : ""}.`;

    const choose = () => {
        const v = sel.value;
        const inScope = v.startsWith("ch:") ? topics.filter((t) => t.chapter === Number(v.slice(3))).map((t) => t.key)
            : v ? [v] : topics.map((t) => t.key);
        const local = here.filter((k) => inScope.includes(k));
        const keys = local.length && !state.total && !payload.topic ? local : inScope;
        const pool = app.content.quiz.filter((q) => keys.includes(q.topic));
        const fresh = pool.filter((q) => !state.asked.includes(q.id));
        if (!fresh.length) return null;
        // What comes next depends on where the student stands now, not on
        // the first attempt alone: an answer put right without revealing it
        // leads to the follow-up, as a right first answer does; an answer
        // that was revealed, or is still wrong, to an easier question.
        const last = state.last;
        const understood = last && (last.now !== undefined ? last.now : last.right) && !last.revealed;
        // Right, but with a hint: a different question on the same topic, to
        // answer alone (one never answered before first, a harder one first).
        if (understood && last.hinted) {
            const answered = app.study.load().answered;
            const same = fresh.filter((q) => q.topic === last.topic && q.id !== last.id);
            if (same.length) return same.sort((a, b) => ((a.id in answered) - (b.id in answered)) || b.level - a.level)[0];
        }
        if (understood) {
            const prev = app.content.quiz.find((q) => q.id === last.id);
            if (prev && prev.followup && fresh.some((q) => q.id === prev.followup)) return fresh.find((q) => q.id === prev.followup);
        }
        if (last && !understood) {
            const same = fresh.filter((q) => q.topic === state.last.topic);
            if (same.length) return same.sort((a, b) => a.level - b.level)[0];
        }
        const { quiz: hist, first: before } = app.study.load();
        // (a question never answered before comes first: a repeat is not new evidence)
        const rank = (q) => {
            const s = hist[q.topic] || { right: 0, wrong: 0 };
            return (s.right - s.wrong) * 10 + (s.right + s.wrong) + q.level * 0.5 + (here.includes(q.topic) ? -100 : 0) + (before && q.id in before ? 1000 : 0);
        };
        return fresh.sort((a, b) => rank(a) - rank(b))[0];
    };

    const ask = async () => {
        qbox.textContent = "";
        const q = choose();
        score.textContent = state.total ? scoreText() : "";
        if (!q) {
            const t = sel.value && !sel.value.startsWith("ch:") ? topics.find((x) => x.key === sel.value) : null;
            if (t) {
                // A topic: its other work, the notes, and asking its questions
                // again on purpose (December 14, 2026).
                const left = leftOn(app, app.study.load(), t);
                const unit = (t.units || []).map((id) => app.byId.get(id)).find(Boolean);
                const p = el("p", { class: "math" }, "You have answered every concept question on ", el("strong", { class: "math names" }, t.name), " in this tab.");
                if (unit) p.append(" To read: ", app.noteLink(unit, (({ kind, rest }) => `${kind}${rest ? " " + rest : ""}`)(app.titleOf(unit)), { class: "math" }), ".");
                const work = topicWork(app, left);
                const again = el("button", { type: "button", class: "small" }, "Ask these questions again");
                again.addEventListener("click", () => {
                    const ids = new Set(app.content.quiz.filter((x) => x.topic === t.key).map((x) => x.id));
                    state.asked = state.asked.filter((id) => !ids.has(id));
                    if (state.last && ids.has(state.last.id)) state.last = null;
                    save(); ask();
                });
                qbox.append(p, ...(work.length ? [el("p", { class: "help" }, "New work on this topic:"), el("div", { class: "actions" }, ...work)] : []),
                    el("div", { class: "actions" }, again), el("p", { class: "help" }, REPEAT_NOTE));
                await app.typeset(qbox);
                return;
            }
            const again = el("button", { type: "button", class: "small" }, "Start again");
            again.addEventListener("click", () => {
                state.asked = []; state.last = null; state.right = 0; state.total = 0; state.hinted = 0;
                save(); ask();
            });
            qbox.append(el("p", {}, `You have answered every question ${sel.value ? "of this chapter" : "here"} this session.`), again);
            return;
        }
        const topic = topics.find((t) => t.key === q.topic);
        const fs = el("fieldset", { class: "question" }, el("legend", { class: "math" }, q.question));
        // Shuffled each time the question is shown (shuffle.js); each radio
        // button's value is the choice's index in the content, and the
        // check, the feedback and the reveal all go by it.
        for (const c of presentChoices(q)) {
            fs.append(el("label", { class: "choice math" }, el("input", { type: "radio", name: "answer", value: String(c.index) }), el("span", { class: "choice-text" }, c.text)));
        }
        const check = el("button", { type: "button", class: "primary" }, "Check");
        const feedback = el("div", { class: "feedback", "aria-live": "polite" });
        // An optional hint (the advanced questions have one): shown on
        // request, under the choices, before the student answers.
        const actions = el("div", { class: "actions" }, check);
        // The first attempt is what the history and the session score count;
        // a right answer after a wrong first attempt is recorded separately.
        // hintBefore: the hint was opened before that first attempt.  A hint
        // is free; the answer is then recorded as given with a hint, which is
        // progress, and is not taken for an answer given alone (mastery.js).
        // The opening of a hint is written to the history at once, by the
        // question's id (study.recordQuizHint): when the question comes back
        // after another mode, another section, a reload or a new session,
        // its hint is shown as already opened, and the answer still counts
        // as given with a hint.  (Until December 13, 2026 this was kept only
        // while the question was on the screen, and leaving it erased it.)
        const answeredBefore = q.id in app.study.load().answered;
        const openedEarlier = !!(q.hint && app.study.hintOpened(q.id));
        let first = true, missed = false, corrected = false, revealed = false, hintBefore = openedEarlier;
        let hintNote = null, hintShown = null;
        if (openedEarlier) {
            hintShown = el("p", { class: "hint-text math" }, el("strong", {}, "Hint. "), q.hint);
            hintNote = el("p", { class: "help hint-note", id: "hint-note" }, answeredBefore ? "You opened this hint earlier." : "You opened this hint earlier, so your answer to this question is recorded as given with a hint: progress, but not yet shown on your own.");
        } else if (q.hint) {
            const hintButton = el("button", { type: "button", class: "small", "aria-describedby": "hint-note" }, "A hint");
            hintNote = el("p", { class: "help hint-note", id: "hint-note" }, HINT_NOTE);
            hintButton.addEventListener("click", async () => {
                app.study.recordQuizHint(q);
                if (first) hintBefore = true;
                const p = el("p", { class: "hint-text math", tabindex: "-1" }, el("strong", {}, "Hint. "), q.hint);
                fs.after(p);
                hintButton.remove();
                hintNote.remove();
                await app.typeset(p);
                p.focus();
                app.say("Hint shown below the choices.");
            });
            actions.append(hintButton);
        }
        qbox.append(el("p", { class: "topic-line math names" }, `${topic ? topic.name : ""} · level ${q.level}`), fs, ...(hintShown ? [hintShown] : []), actions, ...(hintNote ? [hintNote] : []), feedback);
        await app.typeset(qbox);
        check.addEventListener("click", async () => {
            const chosen = fs.querySelector("input:checked");
            if (!chosen) { app.say("Choose an answer first."); return; }
            const i = Number(chosen.value), right = i === q.answer;
            const firstNow = first;
            if (first) {
                app.study.recordQuiz(q, right, { hint: hintBefore });
                state.total++;
                if (right) state.right++;
                if (right && hintBefore) state.hinted = (state.hinted || 0) + 1;
                state.asked.push(q.id);
                // first: the first attempt (what the score counts); now: where
                // the student stands after any correction; revealed: whether
                // the right answer was shown; hinted: right, with a hint.
                state.last = { id: q.id, topic: q.topic, first: right, now: right, revealed: false, hinted: right && hintBefore };
                save();
                first = false;
                missed = !right;
            } else if (right && missed && !corrected && !revealed) {
                app.study.recordCorrection(q);
                corrected = true;
                state.last.now = true;
                save();
            }
            feedback.textContent = "";
            const withHint = right && hintBefore && !missed;
            const said = verdictLine(app, right, q.feedback[i], withHint ? "Right, with a hint" : null);
            feedback.append(...said);
            // Another question of the topic to answer alone, if one is left.
            const another = withHint && app.content.quiz.some((x) => x.topic === q.topic && x.id !== q.id && !state.asked.includes(x.id));
            // (a question answered before counts once, by its first answer)
            if (withHint && firstNow && !answeredBefore) feedback.append(el("p", { class: "help" }, `Recorded in My study as right with a hint: progress, and never counted against you, but not yet shown on your own.${another ? " The next question is on the same topic: a chance to answer one without a hint." : ""}`));
            const buttons = el("div", { class: "actions" });
            if (!right) {
                feedback.append(el("p", { class: "ref-title" }, "Review first:"), app.refLinks(q.review));
                const retry = el("button", { type: "button", class: "small" }, "Try again");
                retry.addEventListener("click", () => { feedback.textContent = ""; chosen.checked = false; fs.querySelector("input").focus(); });
                const reveal = el("button", { type: "button", class: "small" }, "Show the right answer");
                reveal.addEventListener("click", async () => {
                    revealed = true;
                    app.study.recordReveal(q);
                    state.last.revealed = true;
                    state.last.now = false;
                    save();
                    fs.querySelector(`input[value="${q.answer}"]`).closest("label").classList.add("correct");
                    buttons.before(revealedLine(app, q.feedback[q.answer]));
                    reveal.remove();
                    retry.remove();
                    await app.typeset(feedback);
                });
                buttons.append(retry, reveal);
            }
            const next = el("button", { type: "button", class: right ? "primary" : "small" }, another ? "A new question on this topic" : right && q.followup ? "A follow-up question" : "Next question");
            next.addEventListener("click", () => { ask().then(() => { const lg = qbox.querySelector("legend"); if (lg) { lg.setAttribute("tabindex", "-1"); lg.focus(); } }); });
            buttons.append(next);
            feedback.append(buttons);
            score.textContent = scoreText();
            if (corrected && right) said[said.length - 1].after(el("p", { class: "help" }, "Recorded in My study as corrected: right on a later attempt."));
            await app.typeset(feedback);
            app.say(right ? "Right." : "Not this one. See the feedback below.");
        });
    };
    sel.addEventListener("change", () => { state.last = null; save(); ask(); });
    ask();
}

function practice(app, area, payload) {
    const { el, E } = app;
    const byChapter = {};
    for (const [k, name] of Object.entries(E.PRACTICE_KINDS)) (byChapter[E.PRACTICE_CHAPTER[k]] ||= []).push([k, name]);
    const sel = el("select", { id: "practice-kind" }, ...Object.keys(byChapter).sort((a, b) => a - b).map((c) =>
        el("optgroup", { label: `Chapter ${c}` }, ...byChapter[c].map(([k, name]) => el("option", { value: k }, untex(name))))));
    const chapterNow = currentChapter(app);
    sel.value = payload.practice || (byChapter[chapterNow] ? byChapter[chapterNow][0][0] : "rref");
    const fresh = el("button", { type: "button", class: "primary" }, "New problem");
    area.append(el("div", { class: "field" }, el("label", { for: "practice-kind", class: "field-label" }, "Kind of problem"), sel),
        el("p", { class: "help" }, "Problems are made up at random and checked exactly by the companion's own arithmetic."),
        el("div", { class: "actions" }, fresh));
    const box = el("div", { class: "practice-box" });
    area.append(box);

    const make = async () => {
        const p = E.makeProblem(sel.value, (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
        box.textContent = "";
        const prompt = el("div", { class: "prompt math", tabindex: "-1" }, el("h3", {}, "Problem"), el("p", {}, p.prompt));
        box.append(prompt);
        const inputs = {};
        p.inputs.forEach((inp, k) => {
            const id = `pr-${k}`;
            if (inp.type === "yesno") {
                const fs = el("fieldset", { class: "yesno", "aria-label": inp.label.includes("\\(") ? untex(inp.label) : null }, el("legend", { class: "math names" }, inp.label),
                    el("label", {}, el("input", { type: "radio", name: id, value: "yes" }), " Yes"),
                    el("label", {}, el("input", { type: "radio", name: id, value: "no" }), " No"));
                box.append(fs);
                inputs[inp.name] = () => (fs.querySelector("input:checked") || {}).value || "";
            } else {
                const [f, input] = field(app, id, inp.label, null, inp.type === "matrix" || inp.type === "vectors" ? "textarea" : "input", inp.type === "vectors" ? 3 : 2);
                if (inp.type === "matrix") f.append(matrixEditor(app, input, { rows: inp.rows, cols: inp.cols, allowBar: !!inp.bar, bar: !!inp.bar }));
                box.append(f);
                inputs[inp.name] = () => input.value;
            }
        });
        const check = el("button", { type: "button", class: "primary" }, "Check my answer");
        const answer = el("button", { type: "button", class: "small", hidden: true }, "Show the answer");
        const feedback = el("div", { class: "feedback", "aria-live": "polite" });
        const related = app.byId.get(p.related);
        box.append(el("div", { class: "actions" }, check, answer, related ? app.noteLink(related, `A worked example like it (${related.label})`, { class: "small-link" }) : null), feedback);
        // The first attempt that can be read is the one the history counts;
        // an answer that cannot be read (a format problem) is not counted.
        let first = true, missed = false, corrected = false, shown = false;
        check.addEventListener("click", async () => {
            const ans = Object.fromEntries(Object.entries(inputs).map(([k, f]) => [k, f()]));
            const missing = p.inputs.filter((i) => !i.optional && !String(ans[i.name] || "").trim());
            if (missing.length) { app.say(`Fill in: ${missing.map((i) => untex(i.label).replace(/[,:(].*/, "").trim()).join("; ")}.`); return; }
            let verdict;
            try {
                verdict = p.check(ans);
            } catch (error) {
                const kind = error.name === "InputError" ? error.kind || "format" : "internal";
                if (kind === "internal") console.error(error.cause || error);
                feedback.textContent = "";
                if (kind === "format") {
                    feedback.append(el("p", { class: "verdict format math" }, `I could not read your answer: ${error.message}`),
                        el("p", { class: "help" }, "This is about the format, not the mathematics, and it was not counted. Matrices are typed as [1 2; 3 4], vectors as (1, 2), fractions as 3/4."));
                } else {
                    feedback.append(el("p", { class: "verdict problem math" }, `I could not check your answer: ${kind === "internal" ? "the companion ran into an error. The error is in the companion, not in your work." : error.message}`),
                        el("p", { class: "help" }, "It was not counted. Try a new problem."));
                }
                await app.typeset(feedback);
                app.say(kind === "format" ? "Your answer could not be read; it was not counted." : "Your answer could not be checked; it was not counted.");
                return;
            }
            if (first) {
                app.study.recordPractice(p.kind, verdict[0], p.family);
                first = false;
                missed = !verdict[0];
            } else if (verdict[0] && missed && !corrected && !shown) {
                app.study.recordPracticeCorrection(p.kind, p.family);
                corrected = true;
            }
            feedback.textContent = "";
            feedback.append(...practiceVerdict(app, verdict[0], verdict[1]));
            if (!verdict[0] && Object.values(ans).some((a) => ROUNDED.test(String(a)))) feedback.append(el("p", { class: "help" }, ROUNDED_NOTE));
            answer.hidden = shown;
            await app.typeset(feedback);
            app.say(verdict[0] ? "Correct." : "Not yet. See the feedback below.");
        });
        answer.addEventListener("click", async () => {
            shown = true;
            const sol = el("div", { class: "solution" }, el("h3", {}, "Answer"), ...p.solution.map((line) => el("p", { class: "math" }, line)));
            feedback.append(sol);
            answer.hidden = true;
            await app.typeset(sol);
        });
        await app.typeset(box);
        prompt.focus();
    };
    fresh.addEventListener("click", make);
    sel.addEventListener("change", make);
    make();
}

// The verdict of a practice problem.  A message that checks several
// conditions marks each with ✓ or ✗ (engine.js): they are shown as the list
// the constructions use, under a short verdict, and never run together after
// one mark for the whole answer.
function practiceVerdict(app, ok, message) {
    const { el } = app;
    const text = String(message || "");
    const parts = text.split(/\s+(?=[✓✗] )/);
    const marked = parts.filter((t) => /^[✓✗] /.test(t));
    if (!marked.length) return [el("p", { class: `verdict ${ok ? "good" : "bad"} math` }, (ok ? "✓ " : "✗ ") + text)];
    const out = [el("p", { class: `verdict ${ok ? "good" : "bad"}` }, ok ? "✓ Correct." : "✗ Not yet: the parts marked ✗ do not hold.")];
    if (!/^[✓✗] /.test(parts[0])) out.push(el("p", { class: "math" }, parts.shift()));
    out.push(el("ul", { class: "conditions", "aria-label": "What was checked" }, ...parts.map((t) => {
        const good = t.startsWith("✓"), bad = t.startsWith("✗");
        return el("li", { class: `condition ${good ? "good" : bad ? "bad" : ""} math` },
            el("span", { class: "mark", "aria-hidden": "true" }, good ? "✓" : bad ? "✗" : ""),
            el("span", { class: "condition-text" }, el("span", { class: "sr-only" }, good ? "Holds: " : bad ? "Does not hold: " : ""), t.replace(/^[✓✗] /, "")));
    })));
    return out;
}

// Constructions (construct.js), of two kinds, with the same interface.
// A counterexample: a false claim, a task, an optional hint, the fields to
// fill in, and a check that reports every condition.  An example to
// construct: the same without a claim; its requirements are true, and the
// student designs an object that meets them.  Any construction that meets
// all the conditions is accepted.  A construction that cannot be read is
// not counted; one that fails a condition is trial and error, and is never
// counted as a mistake.  How an accepted construction was reached (alone,
// with the hint, after feedback on earlier tries) is recorded with it:
// study.js, mastery.js.
const CONSTRUCT_WORDS = {
    counterexample: {
        state: "construct_task", pick: "A claim to refute", none: "There are no counterexamples to construct yet for the chapters searched.",
        intro: "Every claim here is false. Build a counterexample: the companion checks it exactly, condition by condition, in this browser, and accepts any construction that works.",
        done: "You have already refuted this claim. Another counterexample is welcome.", check: "Check my counterexample",
        accepted: "A counterexample: the claim is false.", notYet: "Not a counterexample yet", why: "Why this refutes the claim", another: "Another claim",
        picture: "A picture of my counterexample",
    },
    example: {
        state: "example_task", pick: "An example to construct", none: "There are no examples to construct yet for the chapters searched.",
        intro: "Each task asks for an object with given properties: the reverse of a calculation. Build one: the companion checks it exactly, condition by condition, in this browser, and accepts any construction that works.",
        done: "You have already built an example for this task. Another one is welcome.", check: "Check my example",
        accepted: "Your example meets every requirement.", notYet: "Not there yet", why: "Why it works", another: "Another task",
        picture: "A picture of my example",
    },
};

function construct(app, area, payload, kind = "counterexample", openTab = null) {
    const { el } = app;
    const W = CONSTRUCT_WORDS[kind];
    const tasks = (app.content.construct || []).filter((t) => CONSTRUCT[t.id] && kindOf(t.id) === kind);
    if (!tasks.length) {
        area.append(el("p", {}, W.none));
        return;
    }
    const doneAt = (id) => ((app.study.load().construct || {})[id] || {}).done || 0;
    const chapters = [...new Set(tasks.map((t) => t.chapter))].sort((a, b) => a - b);
    const sel = el("select", { id: "construct-task" }, ...chapters.map((c) => el("optgroup", { label: `Chapter ${c}` },
        ...tasks.filter((t) => t.chapter === c).map((t) => el("option", { value: t.id }, plainTitle(t.title))))));
    // The task asked for; or the one left open here; or the first task of
    // the chapter being read that is not done yet.
    const here = tasks.filter((t) => t.chapter === currentChapter(app));
    const saved = tasks.find((t) => t.id === app.loadState()[W.state]);
    const start = tasks.find((t) => t.id === payload.construct)
        || (saved && (!here.length || here.includes(saved)) ? saved : null)
        || here.find((t) => !doneAt(t.id)) || here[0] || tasks.find((t) => !doneAt(t.id)) || tasks[0];
    sel.value = start.id;
    area.append(el("div", { class: "field" }, el("label", { for: "construct-task", class: "field-label" }, W.pick), sel), el("p", { class: "help" }, W.intro));
    const box = el("div", { class: "construct-box" });
    area.append(box);

    const build = async (focus) => {
        const t = tasks.find((x) => x.id === sel.value), spec = CONSTRUCT[t.id];
        app.saveState({ [W.state]: t.id });
        box.textContent = "";
        const claim = kind === "counterexample" ? el("div", { class: "claim math", tabindex: "-1" }, el("h3", {}, "The claim (it is false)"), el("p", {}, t.claim)) : null;
        const task = el("div", { class: "construct-task math", tabindex: "-1" }, el("h3", {}, "Your task"), el("p", {}, t.task));
        const top = claim || task;
        box.append(...(claim ? [claim] : []), task);
        if (doneAt(t.id)) box.append(el("p", { class: "help" }, W.done));

        const inputs = {};
        for (const f of spec.fields) {
            const id = `cx-${f.key}`;
            if (f.type === "links") {
                // A network of links: one row of checkboxes for each page.
                const pages = Array.from({ length: f.pages }, (_, k) => k + 1);
                const fs = el("fieldset", { class: "links" }, el("legend", {}, f.label),
                    el("p", { class: "help" }, "Tick the pages that each page links to."),
                    ...pages.map((from) => el("div", { class: "links-row", role: "group", "aria-label": `Page ${from} links to` },
                        el("span", { class: "links-from", "aria-hidden": "true" }, `Page ${from} links to`),
                        ...pages.filter((to) => to !== from).map((to) => el("label", {}, el("input", { type: "checkbox", "data-from": String(from), "data-to": String(to) }), ` page ${to}`)))));
                box.append(fs);
                // Entry (i, j) is 1 when page j links to page i: columns, as in the notes.
                inputs[f.key] = () => "[" + pages.map((to) => pages.map((from) => (fs.querySelector(`input[data-from="${from}"][data-to="${to}"]:checked`) ? "1" : "0")).join(" ")).join("; ") + "]";
                continue;
            }
            const lines = f.type === "matrix" || f.type === "vectors";
            const [wrap, input] = field(app, id, f.label, f.help || null, lines ? "textarea" : "input", f.type === "matrix" ? Math.min(4, f.rows) : f.rows || 2);
            if (f.type === "matrix") wrap.append(matrixEditor(app, input, { rows: f.rows, cols: f.cols, allowBar: !!f.bar, bar: !!f.bar }));
            box.append(wrap);
            inputs[f.key] = () => input.value;
        }

        const check = el("button", { type: "button", class: "primary" }, W.check);
        const hintButton = el("button", { type: "button", class: "small", "aria-describedby": "construct-hint-note" }, "A hint");
        const hintNote = el("p", { class: "help hint-note", id: "construct-hint-note" }, HINT_NOTE);
        const actions = el("div", { class: "actions" }, check, hintButton);
        const feedback = el("div", { class: "feedback", "aria-live": "polite" });
        box.append(actions, hintNote, feedback);
        hintButton.addEventListener("click", async () => {
            // Free, and never a penalty; recorded, so that a construction
            // completed after it is not taken for one made alone.
            app.study.recordConstructHint(t);
            const p = el("p", { class: "hint-text math", tabindex: "-1" }, el("strong", {}, "Hint. "), t.hint);
            task.after(p);
            hintButton.remove();
            hintNote.remove();
            await app.typeset(p);
            p.focus();
            app.say("Hint shown below the task.");
        });

        check.addEventListener("click", async () => {
            const values = Object.fromEntries(Object.entries(inputs).map(([k, read]) => [k, read()]));
            let verdict;
            try {
                verdict = checkConstruction(t.id, values);
            } catch (error) {
                const problem = error && error.name === "InputError" ? error.kind || "format" : "internal";
                if (problem === "internal") console.error((error && error.cause) || error);
                feedback.textContent = "";
                feedback.append(problem === "internal"
                    ? el("p", { class: "verdict problem math", tabindex: "-1" }, "I could not check your construction: the companion ran into an error. The error is in the companion, not in your work.")
                    : el("p", { class: "verdict format math", tabindex: "-1" }, `I could not read your construction: ${error.message}`),
                    el("p", { class: "help" }, problem === "internal" ? "Nothing was counted." : "This is about what was typed, not about the mathematics, and nothing was counted: it is not a try."));
                await app.typeset(feedback);
                feedback.firstChild.focus();
                app.say("Your construction could not be read; nothing was counted.");
                return;
            }
            const rec = app.study.recordConstruct(t, verdict.ok);
            const failing = verdict.checks.filter((c) => !c.ok && !c.pending).length, waiting = verdict.checks.filter((c) => c.pending).length;
            feedback.textContent = "";
            const title = el("p", { class: `verdict ${verdict.ok ? "good" : "bad"}`, tabindex: "-1" },
                verdict.ok ? `✓ ${W.accepted}` : `✗ ${W.notYet}: ${failing} of the ${verdict.checks.length} conditions ${failing === 1 ? "does" : "do"} not hold${waiting ? `, and ${waiting === 1 ? "one was" : `${waiting} were`} not checked` : ""}.`);
            // A condition holds, does not hold, or was not checked (it rests
            // on another one that does not hold: nothing is computed for it).
            const list = el("ul", { class: "conditions", "aria-label": "The conditions of the task" }, ...verdict.checks.map((c) =>
                el("li", { class: `condition ${c.pending ? "pending" : c.ok ? "good" : "bad"} math` }, el("span", { class: "mark", "aria-hidden": "true" }, c.pending ? "–" : c.ok ? "✓" : "✗"),
                    el("span", { class: "condition-text" }, el("span", { class: "sr-only" }, c.pending ? "Not checked: " : c.ok ? "Holds: " : "Does not hold: "), c.text))));
            feedback.append(title, list);
            if (verdict.ok) {
                for (const line of verdict.facts) feedback.append(el("p", { class: "math" }, line));
                feedback.append(el("div", { class: "why math" }, el("h4", {}, W.why), el("p", {}, t.success)));
                if ((t.review || []).length) feedback.append(el("p", { class: "ref-title" }, "In the notes:"), app.refLinks(t.review));
                // How it was reached: alone, or with help (never a penalty).
                const alone = !rec.hint && rec.tries === 1;
                const how = [rec.hint ? "with a hint" : "", rec.tries > 1 ? `after feedback on ${rec.tries === 2 ? "an earlier try" : `${rec.tries - 1} earlier tries`}` : ""].filter(Boolean).join(" and ");
                if (rec.first) {
                    feedback.append(el("p", { class: "help recorded" }, alone ? "Recorded in My study: accepted at the first try, without a hint."
                        : `Recorded in My study as completed ${how}: progress, and never counted against you, but not yet shown on your own.`));
                } else {
                    feedback.append(el("p", { class: "help recorded" }, "This task was already completed: it counts once in My study, however often it is done again."));
                }
                const more = el("div", { class: "actions" });
                // The picture is optional, and drawn from what was just accepted.
                if (hasFigure(t.id)) {
                    const show = el("button", { type: "button", class: "small" }, W.picture);
                    show.addEventListener("click", async () => {
                        const figure = await renderFigure(app, t.id, values);
                        if (!figure) { app.say("No picture could be drawn for this construction."); return; }
                        show.remove();
                        more.after(figure);
                        await app.typeset(figure);
                        figure.draw();
                        figure.focus();
                        app.say("A picture of your construction is shown, with its description in words.");
                    });
                    more.append(show);
                }
                // After a construction completed with help: something else on
                // the topic to do alone.
                if (rec.first && !alone && openTab && app.content.quiz.some((q) => q.topic === t.topic)) {
                    const own = el("button", { type: "button", class: "small" }, "A question on this topic, on your own");
                    own.addEventListener("click", () => openTab("concept", { topic: t.topic }));
                    more.append(own);
                }
                const open = tasks.filter((x) => x.id !== t.id && !doneAt(x.id));
                const next = open.find((x) => x.chapter === t.chapter) || open.find((x) => x.chapter > t.chapter) || open[0];
                if (next) {
                    const go = el("button", { type: "button", class: "primary" }, W.another);
                    go.addEventListener("click", () => { sel.value = next.id; build(true); });
                    more.append(go);
                }
                if (more.children.length) feedback.append(more);
            } else {
                feedback.append(el("p", { class: "help" }, "Change your construction and check it again. A construction that fails is part of the search, and is not counted against you."));
            }
            await app.typeset(feedback);
            title.focus();
            app.say(verdict.ok ? W.accepted : `${W.notYet}. The conditions that do not hold are marked.`);
        });
        await app.typeset(box);
        if (focus) top.focus();
    };
    sel.addEventListener("change", () => build(true));
    build(false);
}

// ======================================================================
//                              visualize
// ======================================================================

// The first matrix written in LaTeX in a text (bmatrix, pmatrix or array).
function matrixInText(E, text) {
    const re = /\\begin\{(bmatrix|pmatrix|smallmatrix)\}([\s\S]*?)\\end\{\1\}/g;
    let m;
    while ((m = re.exec(text || ""))) {
        try {
            const A = E.parseMatrix(m[2]);
            const [rows, cols] = E.shape(A);
            if (rows <= 3 && cols >= 2 && cols <= 3) return A;
        } catch (e) { /* letters in it */ }
    }
    return null;
}

const visualize = {
    title: "Help me visualize",
    render(body, app, payload) {
        const { el, E } = app;
        const form = el("form", { class: "query-form", novalidate: true });
        const [box, area] = field(app, "vis-q", "What would you like to see?",
            "For example: <em>what a one-to-one transformation looks like</em>, <em>a shear</em>, <em>the range of \\(T\\)</em>.", "textarea", 2);
        area.value = payload.query || "";
        area.addEventListener("focus", app.warmUp, { once: true });
        const go = el("button", { type: "submit", class: "primary" }, "Find figures");
        form.append(box, el("div", { class: "actions" }, go));
        const results = el("section", { class: "results", hidden: true, "aria-labelledby": "vis-results" },
            el("h3", { id: "vis-results", class: "results-heading" }, "Figures in the notes"), el("p", { class: "weak", hidden: true }), el("ol", { class: "list" }));

        const own = el("section", { class: "explore-own", "aria-labelledby": "own-title" }, el("h3", { id: "own-title" }, "Explore your own matrix"));
        const [mBox, mInput] = field(app, "own-a", "A matrix with at most 3 rows and 3 columns", "As in <kbd>[1 0; 1 1; 0 1]</kbd>. The explorer shows \\(T(\\vec{x}) = A\\vec{x}\\): an input and its output, the range, and the solutions of \\(T(\\vec{x}) = \\vec{b}\\).", "input");
        const [xBox, xInput] = field(app, "own-x", "An input vector (optional)", "As in <kbd>(1, 2)</kbd>.", "input");
        const exploreBtn = el("button", { type: "button", class: "primary" }, "Explore");
        const stage = el("div", { class: "own-stage", "aria-live": "polite" });
        mBox.append(matrixEditor(app, mInput, { max: 3, allowBar: false }));
        own.append(mBox, xBox, el("div", { class: "actions" }, exploreBtn), stage);
        // Predict, explore, explain: the authored activities, if any.
        const pee = predictExploreExplain(app, payload);
        body.append(form, results, ...(pee ? [pee] : []), own);

        const fromBlock = payload.block ? matrixInText(E, payload.block.text) : null;
        if (fromBlock) mInput.value = E.plainMatrix(fromBlock);

        const run = async () => {
            const q = area.value.trim();
            if (!q) { app.say("Type what you would like to see."); area.focus(); return; }
            go.disabled = true;
            try {
                await app.find("visualize", q, { section: app.ctx.sec }, async (res, info) => {
                    app.weakGate(results, "visualize", res.weak, res.later, "Figures in the notes");
                    results.hidden = false;
                    await app.showCards(results.querySelector(".list"), res.results.map((r) => r.unit), { openLabel: "Show it in the notes" });
                    const n = res.results.length;
                    app.say(`${res.weak ? `No close figure: ${n} folded away` : `${n} figures`}${info.final ? "" : " (matching words for now)"}.`);
                });
            } finally {
                go.disabled = false;
            }
        };
        form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
        area.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
        });
        for (const input of [mInput, xInput]) {
            input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); exploreBtn.click(); } });
        }

        exploreBtn.addEventListener("click", async () => {
            stage.textContent = "";
            let A, x = null;
            try {
                A = E.parseMatrix(mInput.value);
                const [r, c] = E.shape(A);
                if (r > 3 || c > 3) throw new Error("The explorer draws matrices with at most 3 rows and 3 columns.");
                if (A.bar > 0) throw new Error("Give the matrix \\(A\\) without a bar.");
                if (xInput.value.trim()) {
                    x = E.parseVector(xInput.value);
                    if (x.length !== c) throw new Error(`The input needs ${c} entries, one for each column of \\(A\\).`);
                }
            } catch (error) {
                stage.append(el("p", { class: "verdict bad math" }, error.message));
                await app.typeset(stage);
                app.say(error.message);
                return;
            }
            const q = `mat=${E.explorerParam(A)}${x ? `&x=${x.map((v) => (v.d === 1n ? String(v.n) : String(+v.toNumber().toFixed(4)))).join(",")}` : ""}&show=true`;
            const src = `../external/demos-manim/axb.html?${q}`;
            const words = el("div", { class: "describe-now" }, el("h4", {}, "In words"), ...E.describeTransformation(A).map((line) => el("p", { class: "math" }, line)));
            stage.append(
                el("iframe", { class: "explorer", title: "Explorer of T(x) = Ax for your matrix", src }),
                el("p", {}, el("a", { href: src, target: "_blank", rel: "noopener" }, "Open the explorer in a new tab")),
                words,
            );
            await app.typeset(words);
            app.say("The explorer is open below, with a description in words.");
        });

        if (payload.run && area.value.trim()) run();
        if (fromBlock) app.say("The matrix of this passage is ready to explore below.");
    },
};

// ======================================================================
//                         connect the concepts
// ======================================================================

const connect = {
    title: "Connect the concepts",
    render(body, app, payload) {
        const { el } = app;
        const graph = app.content.graph;
        const pickable = app.index.units.filter((u) => ["definition", "theorem", "remark"].includes(u.kind) && graph.nodes[u.id] && !u.facet);
        const bySection = new Map();
        for (const u of pickable) {
            if (!bySection.has(u.section)) bySection.set(u.section, []);
            if (!bySection.get(u.section).some((x) => x.id === u.id)) bySection.get(u.section).push(u);
        }
        const sel = el("select", { id: "connect-pick" });
        for (const [section, units] of bySection) {
            const g = el("optgroup", { label: plainTitle(section) });
            for (const u of units) g.append(el("option", { value: u.id }, plainTitle(`${u.label} ${u.title}`)));
            sel.append(g);
        }
        const [qBox, qInput] = field(app, "connect-q", "Or type a concept", "For example: <em>one-to-one</em>, <em>span</em>, <em>matrix of a linear transformation</em>.", "input");
        qInput.addEventListener("focus", app.warmUp, { once: true });
        const findBtn = el("button", { type: "button", class: "small" }, "Find it");
        const view = el("div", { class: "concept-view" });
        body.append(el("div", { class: "field" }, el("label", { for: "connect-pick", class: "field-label" }, "A definition, theorem or remark"), sel),
            qBox, el("div", { class: "actions" }, findBtn), view);

        const showNode = async (id, focus) => {
            const u = app.byId.get(id);
            if (!u) return;
            sel.value = id;
            view.textContent = "";
            const head = el("h3", { class: "results-heading", tabindex: "-1" }, "Connections of");
            view.append(head, app.card(u, { actions: (x) => app.resultActions(x).filter((b) => b.textContent !== "How it connects") }));

            const rels = app.content.relations.filter((r) => r.items.some((i) => i.id === id));
            for (const r of rels) {
                const list = el("ul", { class: "relation-items" });
                for (const item of r.items) {
                    const target = item.id && app.byId.get(item.id);
                    const li = el("li", { class: item.id === id ? "this-one math" : "math" }, item.text, " ");
                    if (target && item.id !== id) li.append(goButton(item.id, target));
                    if (item.id === id) li.append(el("span", { class: "this-label" }, "(this one)"));
                    list.append(li);
                }
                view.append(el("section", { class: "relation" }, el("h4", { class: "math" }, (r.kind === "equivalent" ? "Equivalent: " : "Leads to: ") + r.title), el("p", { class: "math" }, r.statement), list));
            }
            const out = graph.edges.filter((e) => e[0] === id && e[2] === "uses").map((e) => e[1]);
            const inc = graph.edges.filter((e) => e[1] === id && e[2] === "uses").map((e) => e[0]);
            const usedBy = inc.filter((x) => graph.nodes[x] && graph.nodes[x].kind !== "example");
            const examples = inc.filter((x) => graph.nodes[x] && graph.nodes[x].kind === "example");
            const lists = [["It builds on", out], ["Used by", usedBy], ["Examples that use it", examples]];
            for (const [title, ids] of lists) {
                const uniq = [...new Set(ids)].filter((x) => app.byId.get(x));
                if (!uniq.length) continue;
                const ul = el("ul", { class: "neighbors" });
                for (const x of uniq) {
                    const t = app.byId.get(x);
                    ul.append(el("li", { class: "math" }, app.noteLink(t, `${t.label}${t.title ? " " + t.title : ""}`), " ", ["definition", "theorem", "remark"].includes(t.kind) ? goButton(x, t) : null));
                }
                view.append(el("section", {}, el("h4", {}, title), ul));
            }
            if (!rels.length && !out.length && !inc.length) view.append(el("p", {}, "The notes do not link this to other parts by cross-references yet."));
            const neighbors = [...new Set([...rels.flatMap((r) => r.items.map((i) => i.id)).filter((x) => x && x !== id), ...out, ...inc])].filter((x) => graph.nodes[x]).slice(0, 10);
            if (neighbors.length) view.append(miniMap(id, neighbors));
            await app.typeset(view);
            app.fitPreviews(view);
            if (focus) head.focus();
        };

        function goButton(id, t) {
            const b = el("button", { type: "button", class: "tiny", "aria-label": `Show the connections of ${t.label}` }, "Connections");
            b.addEventListener("click", () => showNode(id, true));
            return b;
        }

        function miniMap(center, neighbors) {
            const ns = "http://www.w3.org/2000/svg";
            const W = 380, H = 260, cx = W / 2, cy = H / 2, R = 100;
            const svg = document.createElementNS(ns, "svg");
            svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
            svg.setAttribute("class", "mini-map");
            svg.setAttribute("aria-hidden", "true");
            const pos = neighbors.map((_, i) => {
                const a = (2 * Math.PI * i) / neighbors.length - Math.PI / 2;
                return [cx + R * 1.45 * Math.cos(a), cy + R * Math.sin(a)];
            });
            const short = (id) => {
                const n = graph.nodes[id];
                return n ? n.label.replace(/^(Definition|Theorem|Remark|Example|Figure|Algorithm|Principle)/, (m) => ({ Definition: "Def.", Theorem: "Thm.", Remark: "Rem.", Example: "Ex.", Figure: "Fig.", Algorithm: "Alg.", Principle: "Prin." })[m]) : id;
            };
            neighbors.forEach((nid, i) => {
                const line = document.createElementNS(ns, "line");
                line.setAttribute("x1", cx); line.setAttribute("y1", cy);
                line.setAttribute("x2", pos[i][0]); line.setAttribute("y2", pos[i][1]);
                line.setAttribute("class", "edge");
                svg.append(line);
            });
            const nodeG = (id, x, y, main) => {
                const g = document.createElementNS(ns, "g");
                g.setAttribute("class", `node kind-${graph.nodes[id].kind}${main ? " main" : ""}`);
                const c = document.createElementNS(ns, "circle");
                c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", main ? 30 : 22);
                const t = document.createElementNS(ns, "text");
                t.setAttribute("x", x); t.setAttribute("y", y + 4);
                t.textContent = short(id);
                g.append(c, t);
                if (!main) {
                    g.addEventListener("click", () => {
                        const n = graph.nodes[id];
                        if (["definition", "theorem", "remark"].includes(n.kind)) showNode(id, true);
                        else app.openInNotes(n.page, id);
                    });
                }
                return g;
            };
            neighbors.forEach((nid, i) => svg.append(nodeG(nid, pos[i][0], pos[i][1], false)));
            svg.append(nodeG(center, cx, cy, true));
            return el("figure", { class: "map-figure" }, svg, el("figcaption", {}, "A map of these connections (the lists above give them in words). Click a circle to move to it."));
        }

        sel.addEventListener("change", () => showNode(sel.value, false));
        const doFind = async () => {
            const q = qInput.value.trim();
            if (!q) { app.say("Type a concept first."); qInput.focus(); return; }
            const res = await findFinal(app, "concept", q, { section: app.ctx.sec }, 1);
            const top = res && res.results[0];
            if (top) { await showNode(top.unit.id, true); app.say(`Showing ${top.unit.label}.`); }
        };
        findBtn.addEventListener("click", doFind);
        qInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doFind(); } });

        const first = payload.node
            || (pickable.find((u) => u.sec === app.ctx.sec && u.kind === "definition") || {}).id
            || (graph.nodes["def-linear-transformation"] ? "def-linear-transformation" : pickable[0] && pickable[0].id);
        if (first) showNode(first, !!payload.node);
    },
};

// ======================================================================
//                              check my work
// ======================================================================

const VECTORS = "One vector per line, as in <kbd>(1, 2, 3)</kbd>.";

// Why a check gave no verdict: something typed could not be read (format),
// the problem itself cannot be checked as given (sizes that do not fit, a
// matrix that is not square or not stochastic, vectors that are not a
// basis), or the companion failed.  None of these is about the answer's
// mathematics, and none shows a check mark.
function failure(error) {
    const kind = error && error.name === "InputError" ? error.kind || "format" : "internal";
    if (kind === "format") return { ok: "format", title: "I could not read that", lines: [error.message, "This is about the format of what you typed, not the mathematics."] };
    if (kind === "problem") return { ok: "problem", title: "This problem cannot be checked as given", lines: [error.message, "This is about the problem you entered (the matrix or the vectors of the question), not about your answer; nothing was checked."] };
    console.error((error && error.cause) || error);
    return { ok: "problem", title: "Something went wrong while checking", lines: ["The error is in the companion, not in your work; nothing was checked. Try again, or check the computation by hand."] };
}
const CHECKS = {
    steps: {
        chapter: 1, name: "A row reduction, step by step",
        fields: [["steps", "Your matrices, from the one you started with to your last step", "One matrix per line group, separated by a blank line or <kbd>-&gt;</kbd>. Example: <kbd>[1 2 | 3; 2 1 | 0] -&gt; [1 2 | 3; 0 -3 | -6]</kbd>. Each step is checked for row equivalence with the one before (no arithmetic slip); the row operation of each step is named when it is a single one.", 5, { steps: true, bar: true }]],
        run: (E, v) => E.checkSteps(v.steps),
    },
    rref: {
        chapter: 1, name: "A reduced row-echelon form",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, {}], ["r", "Your reduced row-echelon form of \\(A\\)", null, 2, { follow: "a" }]],
        run: (E, v) => E.checkRref(v.a, v.r),
    },
    solution: {
        chapter: 1, name: "A solution of a system",
        fields: [["aug", "The augmented matrix \\([A \\mid \\vec{b}]\\)", MATRIX_HELP, 2, { bar: true }], ["p", "Your solution (or one particular solution)", "As in <kbd>(2, 3, 0)</kbd>. Leave it empty if you found that there is no solution.", 1], ["dirs", "Your direction vectors, if the solution has free variables (optional)", "One per line, as in <kbd>(-1, -1, 1)</kbd>, for \\(\\vec{x} = \\vec{p} + s\\vec{v}_1 + t\\vec{v}_2\\).", 2]],
        run: (E, v) => E.checkSolution(v.aug, v.p, v.dirs),
    },
    span: {
        chapter: 2, name: "A vector as a linear combination (span)",
        fields: [["vs", "The vectors", VECTORS, 3], ["b", "The vector \\(\\vec{b}\\)", "As in <kbd>(0, 2, 1)</kbd>.", 1], ["w", "Your weights, if \\(\\vec{b}\\) is in the span (optional)", "As in <kbd>(-4, 3)</kbd>, one weight for each vector.", 1]],
        yesno: [["in", "Is \\(\\vec{b}\\) in the span, in your answer?"]],
        run: (E, v) => E.checkSpan(v.vs, v.b, v.in ? v.in === "yes" : null, v.w),
    },
    independence: {
        chapter: 2, name: "Linear independence",
        fields: [["vs", "The vectors", VECTORS, 3], ["w", "Weights of a nontrivial relation, if dependent (optional)", "As in <kbd>(1, 1, -1)</kbd>: \\(c_1\\vec{v}_1 + \\cdots = \\vec{0}\\).", 1]],
        yesno: [["ind", "Are they linearly independent, in your answer?"]],
        run: (E, v) => E.checkIndependence(v.vs, v.ind ? v.ind === "yes" : null, v.w),
    },
    product: {
        chapter: 2, name: "A matrix\u2013vector product",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["x", "The vector \\(\\vec{x}\\)", "As in <kbd>(1, -1, 2)</kbd>.", 1], ["y", "Your answer for \\(A\\vec{x}\\)", null, 1]],
        run: (E, v) => E.checkProduct(v.a, v.x, v.y),
    },
    matrix: {
        chapter: 3, name: "The matrix of a linear transformation",
        fields: [["t", "The formula of \\(T\\)", "As in <kbd>T(x, y) = (x + 2y, x - y)</kbd>; products like <kbd>xy</kbd> and powers like <kbd>x^2</kbd> are understood.", 1], ["m", "Your matrix (leave empty to see it)", MATRIX_HELP, 2, { allowBar: false }]],
        run: (E, v) => E.checkMatrixOfT(v.t, v.m),
    },
    oneonto: {
        chapter: 3, name: "One-to-one and onto",
        fields: [["a", "The matrix \\(A\\) of \\(T(\\vec{x}) = A\\vec{x}\\)", MATRIX_HELP, 2, { allowBar: false }]],
        yesno: [["one", "Is \\(T\\) one-to-one, in your answer?"], ["onto", "Is \\(T\\) onto, in your answer?"]],
        run: (E, v) => E.checkOneToOneOnto(v.a, v.one ? v.one === "yes" : null, v.onto ? v.onto === "yes" : null),
    },
    claim: {
        chapter: 3, name: "A claim about every matrix of one size (find a counterexample)",
        special: true,
    },
    matmul: {
        chapter: 4, name: "A product of two matrices",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["b", "The matrix \\(B\\)", null, 2, { allowBar: false }], ["c", "Your \\(AB\\) (leave empty to see it)", null, 2, { allowBar: false }]],
        run: (E, v) => E.checkMatMul(v.a, v.b, v.c),
    },
    inverse: {
        chapter: 4, name: "An inverse",
        fields: [["a", "The square matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["b", "Your inverse (leave empty if you found that \\(A\\) is not invertible)", null, 2, { allowBar: false, follow: "a" }]],
        run: (E, v) => E.checkInverse(v.a, v.b),
    },
    colbasis: {
        chapter: 5, name: "A basis of \\(\\operatorname{Col} A\\)",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["vs", "Your basis of \\(\\operatorname{Col} A\\)", VECTORS, 3]],
        run: (E, v) => E.checkBasis(v.a, "col", v.vs),
    },
    nulbasis: {
        chapter: 5, name: "A basis of \\(\\operatorname{Nul} A\\)",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["vs", "Your basis of \\(\\operatorname{Nul} A\\)", VECTORS, 3]],
        run: (E, v) => E.checkBasis(v.a, "nul", v.vs),
    },
    determinant: {
        chapter: 6, name: "A determinant",
        fields: [["a", "The square matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["d", "Your \\(\\det A\\) (leave empty to see it)", "A number, as in <kbd>-5</kbd> or <kbd>3/2</kbd>.", 1]],
        run: (E, v) => E.checkDeterminant(v.a, v.d),
    },
    coordinates: {
        chapter: 7, name: "Coordinates relative to a basis of \\(\\R^n\\)",
        fields: [["bs", "The basis vectors \\(\\vec{b}_1, \\vec{b}_2, \\ldots\\)", VECTORS, 3], ["x", "The vector \\(\\vec{x}\\)", "As in <kbd>(7, 3)</kbd>.", 1], ["c", "Your coordinates \\([\\vec{x}]_{\\mathcal{B}}\\) (leave empty to see them)", "As in <kbd>(1, 2)</kbd>.", 1]],
        run: (E, v) => E.checkCoordinates(v.bs, v.x, v.c),
    },
    eigen: {
        chapter: 8, name: "An eigenvector",
        fields: [["a", "The square matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["v", "Your vector \\(\\vec{v}\\)", "As in <kbd>(1, 1)</kbd>.", 1], ["l", "Your eigenvalue \\(\\lambda\\)", "A number, as in <kbd>3</kbd> or <kbd>1/2</kbd>.", 1]],
        run: (E, v) => E.checkEigen(v.a, v.v, v.l),
    },
    diagonal: {
        chapter: 8, name: "A diagonalization \\(A = PDP^{-1}\\)",
        fields: [["a", "The square matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["p", "Your \\(P\\) (eigenvectors as columns)", null, 2, { allowBar: false, follow: "a" }], ["d", "Your \\(D\\) (eigenvalues on the diagonal)", null, 2, { allowBar: false, follow: "a" }]],
        run: (E, v) => E.checkDiagonalization(v.a, v.p, v.d),
    },
    steady: {
        chapter: 9, name: "A steady state of a Markov chain",
        fields: [["t", "The transition matrix \\(T\\)", MATRIX_HELP, 2, { allowBar: false }], ["s", "Your steady state vector", "As in <kbd>(1/5, 4/5)</kbd>.", 1]],
        run: (E, v) => E.checkSteadyState(v.t, v.s),
    },
    projection: {
        chapter: 10, name: "An orthogonal projection",
        fields: [["ws", "Vectors spanning \\(W\\)", VECTORS, 3], ["b", "The vector \\(\\vec{b}\\)", "As in <kbd>(1, 2, 3)</kbd>.", 1], ["p", "Your projection of \\(\\vec{b}\\) onto \\(W\\) (leave empty to see it)", null, 1]],
        run: (E, v) => E.checkProjection(v.ws, v.b, v.p),
    },
    gramschmidt: {
        chapter: 10, name: "A Gram\u2013Schmidt computation",
        fields: [["vs", "The original vectors \\(\\vec{v}_1, \\vec{v}_2, \\ldots\\)", VECTORS, 3], ["ws", "Your orthogonal vectors \\(\\vec{w}_1, \\vec{w}_2, \\ldots\\)", VECTORS, 3]],
        run: (E, v) => E.checkGramSchmidt(v.vs, v.ws),
    },
    leastsquares: {
        chapter: 10, name: "A least-squares solution",
        fields: [["a", "The matrix \\(A\\)", MATRIX_HELP, 2, { allowBar: false }], ["b", "The vector \\(\\vec{b}\\)", "As in <kbd>(1, 1, 0)</kbd>.", 1], ["x", "Your least-squares solution (leave empty to see it)", null, 1]],
        run: (E, v) => E.checkLeastSquares(v.a, v.b, v.x),
    },
};

// The kinds of check that suit a chapter, first one of them.
const FIRST_CHECK = { 1: "steps", 2: "span", 3: "matrix", 4: "inverse", 5: "colbasis", 6: "determinant", 7: "coordinates", 8: "eigen", 9: "steady", 10: "projection" };

const check = {
    title: "Check my work",
    render(body, app, payload) {
        const { el, E } = app;
        const chapters = [...new Set(Object.values(CHECKS).map((c) => c.chapter))];
        const sel = el("select", { id: "check-kind" }, ...chapters.map((ch) => el("optgroup", { label: `Chapter ${ch}` },
            ...Object.entries(CHECKS).filter(([, c]) => c.chapter === ch).map(([k, c]) => el("option", { value: k }, untex(c.name))))));
        const saved = app.loadState().check_kind, here = currentChapter(app);
        sel.value = payload.kind || (CHECKS[saved] && (CHECKS[saved].chapter === here || !FIRST_CHECK[here]) ? saved : FIRST_CHECK[here] || "steps");
        const form = el("div", { class: "check-form" });
        const result = el("div", { class: "check-result", "aria-live": "polite" });
        body.append(el("div", { class: "field" }, el("label", { for: "check-kind", class: "field-label" }, "What would you like to check?"), sel),
            el("p", { class: "help" }, "Checked exactly, with fractions, by the companion's own arithmetic in this browser."), form, result);

        const build = async () => {
            app.saveState({ check_kind: sel.value });
            const c = CHECKS[sel.value];
            form.textContent = "";
            result.textContent = "";
            const values = {};
            if (c.special) {
                const m = el("select", { id: "cl-m" }, ...[1, 2, 3, 4].map((k) => el("option", { value: String(k) }, String(k))));
                const n = el("select", { id: "cl-n" }, ...[1, 2, 3, 4].map((k) => el("option", { value: String(k) }, String(k))));
                m.value = "2"; n.value = "3";
                const neg = el("select", { id: "cl-neg" }, el("option", { value: "is" }, "is"), el("option", { value: "isnot" }, "is not"));
                const prop = el("select", { id: "cl-p" }, el("option", { value: "one-to-one" }, "one-to-one"), el("option", { value: "onto" }, "onto"), el("option", { value: "both" }, "one-to-one and onto"));
                const sentence = el("p", { class: "claim-builder" }, "Every ", el("label", { for: "cl-m", class: "sr-only" }, "rows"), m, " \\(\\times\\) ", el("label", { for: "cl-n", class: "sr-only" }, "columns"), n,
                    " matrix \\(A\\) gives a transformation \\(T(\\vec{x}) = A\\vec{x}\\) that ", el("label", { for: "cl-neg", class: "sr-only" }, "is or is not"), neg, " ", el("label", { for: "cl-p", class: "sr-only" }, "property"), prop, ".");
                const go = el("button", { type: "button", class: "primary" }, "Test the claim");
                go.addEventListener("click", async () => {
                    const r = E.testClaim(m.value, n.value, prop.value, neg.value === "isnot");
                    const lines = [r.claim, r.why];
                    if (r.counterexample) lines.push(`Counterexample: \\(A = ${E.texMatrix(r.counterexample)}\\).`);
                    const box = outcome(app, r.holds, r.holds ? "The claim is true" : "The claim is false", lines);
                    await show(app, result, box);
                    app.say(r.holds ? "The claim is true." : "The claim is false; a counterexample is shown.");
                });
                form.append(sentence, el("div", { class: "actions" }, go));
                await app.typeset(form);
                return;
            }
            // A fifth element: the matrix editor's options (a matrix field).
            const inputs = {};
            c.fields.forEach(([key, label, help, rows, editor]) => {
                const [f, input] = field(app, `ck-${key}`, label, help, rows > 1 ? "textarea" : "input", rows);
                if (editor) f.append(matrixEditor(app, input, Object.assign({}, editor, { follow: editor.follow ? inputs[editor.follow] : undefined })));
                form.append(f);
                inputs[key] = input;
                values[key] = () => input.value;
            });
            (c.yesno || []).forEach(([key, label]) => {
                const fs = el("fieldset", { class: "yesno", "aria-label": label.includes("\\(") ? untex(label) : null }, el("legend", { class: "math names" }, label),
                    el("label", {}, el("input", { type: "radio", name: `ck-${key}`, value: "yes" }), " Yes"),
                    el("label", {}, el("input", { type: "radio", name: `ck-${key}`, value: "no" }), " No"));
                form.append(fs);
                values[key] = () => (fs.querySelector("input:checked") || {}).value || "";
            });
            const go = el("button", { type: "button", class: "primary" }, "Check");
            go.addEventListener("click", async () => {
                const v = Object.fromEntries(Object.entries(values).map(([k, f]) => [k, f()]));
                let r;
                try { r = c.run(E, v); } catch (error) { r = failure(error); }
                // (only the student's own answers: the fields labelled "Your ...")
                const answers = c.fields.filter(([, label]) => label.startsWith("Your")).map(([key]) => v[key]);
                if (r.ok === false && answers.some((a) => ROUNDED.test(String(a || "")))) r = { ...r, lines: [...(r.lines || []), ROUNDED_NOTE] };
                await show(app, result, outcome(app, r.ok, r.title, r.lines));
                app.say(r.title + ".");
            });
            form.append(el("div", { class: "actions" }, go));
            await app.typeset(form);
        };
        sel.addEventListener("change", build);
        build();
    },
};

// ======================================================================
//                             prerequisites
// ======================================================================

const prereq = {
    title: "Review prerequisites",
    render(body, app, payload) {
        const { el } = app;
        const authored = app.content.prerequisites;
        const auto = app.content.prerequisites_auto || {};
        const sections = [];
        for (const u of app.index.units) if (u.sec && !sections.some((s) => s.sec === u.sec)) sections.push({ sec: u.sec, name: u.section });
        const chapterOf = (name) => Number((/^(\d+)\./.exec(name) || [0, 0])[1]);
        const groups = [...new Set(sections.map((x) => chapterOf(x.name)))];
        const sel = el("select", { id: "pre-sec" }, ...groups.map((c) => el("optgroup", { label: `Chapter ${c}` },
            ...sections.filter((x) => chapterOf(x.name) === c).map((x) => el("option", { value: x.sec }, plainTitle(x.name))))));
        sel.value = payload.sec || (sections.some((s) => s.sec === app.ctx.sec) ? app.ctx.sec : (Object.keys(authored)[0] || sections[0].sec));
        const view = el("div", { class: "prereq-view" });
        body.append(el("div", { class: "field" }, el("label", { for: "pre-sec", class: "field-label" }, "The section you want to be ready for"), sel), view);

        const draw = async () => {
            view.textContent = "";
            const needs = authored[sel.value] || [];
            const listed = new Set(needs.map((n) => n.id).filter(Boolean));
            if (needs.length) {
                const ul = el("ul", { class: "prereq-list" });
                for (const n of needs) {
                    const u = n.id && app.byId.get(n.id);
                    const li = el("li", {});
                    if (u) li.append(el("p", { class: "math" }, app.noteLink(u, `${u.label} ${u.title}`)));
                    li.append(el("p", { class: "math why" }, n.why || n.text));
                    ul.append(li);
                }
                view.append(el("h3", { class: "results-heading" }, "What this section builds on"), ul);
            }
            const more = (auto[sel.value] || []).filter((id) => !listed.has(id) && app.byId.get(id));
            if (more.length) view.append(el("h3", { class: "results-heading" }, needs.length ? "Also referred to in this section" : "Earlier parts this section refers to"), app.refLinks(more));
            if (!needs.length && !more.length) view.append(el("p", {}, "This section refers to nothing earlier in the searched chapters."));
            const topics = app.content.topics.filter((t) => t.section === sel.value);
            if (topics.length) {
                const b = el("button", { type: "button", class: "small" }, "Test my understanding of this section");
                b.addEventListener("click", () => app.setMode("quiz", { topic: topics[0].key }));
                view.append(el("div", { class: "actions" }, b));
            }
            await app.typeset(view);
        };
        sel.addEventListener("change", draw);
        draw();
    },
};

// ======================================================================
//                                my study
// ======================================================================

const SEGMENTS = { new: 0, review: 1, developing: 2, demonstrated: 3 };
const ACTION = { new: "Start", review: "Review", developing: "Continue", demonstrated: "Check again" };
const plainText = (t) => untex(t);

// The overview at the top of the mastery map (December 14, 2026): the
// topics by state, as a ring with its legend, and each chapter as a bar.
// Demonstrated is split into kept ("Retained": right on different items at
// least a week apart) and recent; "Review next" is counted with Developing
// here, while the topic list below still names it.  The ring and the bars
// are drawn for the eye only: the legend and the fractions say the same in
// words.
const JOURNEY = [
    ["retained", "Retained", (r) => r.state === "demonstrated" && r.facts.keptDays > 0],
    ["recent", "Demonstrated recently", (r) => r.state === "demonstrated" && !(r.facts.keptDays > 0)],
    ["developing", "Developing", (r) => r.state === "developing" || r.state === "review"],
    ["new", "Not started", (r) => r.state === "new"],
];
const CHAPTER_NAMES = { 1: "Linear systems", 2: "Vectors", 3: "Transformations", 4: "Matrix algebra", 5: "Subspaces", 6: "Determinants", 7: "Vector spaces", 8: "Eigenvalues", 9: "Applications", 10: "Orthogonality" };

export function journeyCounts(rows) {
    return JOURNEY.map(([key, label, is]) => ({ key, label, n: rows.filter(is).length }));
}

function journeyCard(app, map) {
    const { el } = app;
    const total = map.rows.length;
    const counts = journeyCounts(map.rows);
    const R = 46, C = 2 * Math.PI * R, shown = counts.filter((c) => c.n);
    const gap = shown.length > 1 ? 1.6 : 0;
    let at = 0;
    const arcs = shown.map((c) => {
        const len = (c.n / total) * C;
        const arc = `<circle class="arc arc-${c.key}" cx="60" cy="60" r="${R}" stroke-dasharray="${Math.max(len - gap, 0.01).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-at).toFixed(2)}"></circle>`;
        at += len;
        return arc;
    }).join("");
    const ring = el("div", { class: "journey-ring", "aria-hidden": "true" },
        el("span", { class: "journey-svg", html: `<svg viewBox="0 0 120 120" focusable="false"><g transform="rotate(-90 60 60)">${arcs}</g></svg>` }),
        el("span", { class: "journey-total" }, el("strong", {}, String(total)), el("span", {}, total === 1 ? "learning topic" : "learning topics")));
    const legend = el("ul", { class: "journey-legend", "aria-label": `Your ${total} topics by state` }, ...counts.map((c) =>
        el("li", { class: `journey-${c.key}` }, el("span", { class: "swatch", "aria-hidden": "true" }), el("span", { class: "label" }, c.label), el("span", { class: "count" }, String(c.n)))));
    const chapters = [...new Set(map.rows.map((r) => r.topic.chapter || 0))].sort((a, b) => a - b);
    const bars = el("ul", { class: "journey-chapters", "aria-labelledby": "journey-chapters-title" }, ...chapters.map((ch) => {
        const rows = map.rows.filter((r) => (r.topic.chapter || 0) === ch);
        const done = rows.filter((r) => r.state === "demonstrated").length;
        const fill = el("span", { class: "fill" });
        fill.style.width = `${rows.length ? ((100 * done) / rows.length).toFixed(1) : 0}%`;
        return el("li", { title: ch ? `Chapter ${ch}` : null },
            el("span", { class: "chapter-label" },
                el("span", { class: "name" }, CHAPTER_NAMES[ch] || (ch ? `Chapter ${ch}` : "Topics"), ch ? el("span", { class: "sr-only" }, ` (Chapter ${ch})`) : null),
                el("span", { class: "fraction", "aria-hidden": "true" }, `${done}/${rows.length}`),
                el("span", { class: "sr-only" }, `: ${done} of ${rows.length} ${rows.length === 1 ? "topic" : "topics"} retained or demonstrated`)),
            el("span", { class: "bar", "aria-hidden": "true" }, fill));
    }));
    bars.style.setProperty("--rows", String(Math.ceil(chapters.length / 2)));
    return el("div", { class: "journey" },
        el("h4", { class: "journey-title" }, "My linear algebra journey"),
        el("p", { class: "journey-sub" }, `From your answers in this browser · ${total} topics`),
        el("div", { class: "journey-top" }, ring, legend),
        el("div", { class: "journey-chapters-head" }, el("h5", { id: "journey-chapters-title" }, "Chapter progress"), el("span", { class: "journey-key" }, "Retained or demonstrated / total")),
        bars);
}

// The mastery map (mastery.js): each topic's state, as a meter of three
// segments and in words, grouped by section, with a suggested next step.
function masteryView(app, s) {
    const { el } = app;
    const chapter = currentChapter(app);
    const map = masteryMap(s, app.content, { section: app.ctx.sec, chapter });
    const view = el("section", { class: "mastery", "aria-labelledby": "mastery-title" }, el("h3", { id: "mastery-title", class: "results-heading" }, "Mastery map"));
    if (!map.rows.length) {
        view.append(el("p", {}, "There are no topics yet for the chapters searched."));
        return view;
    }
    view.append(journeyCard(app, map));
    view.append(el("p", { class: "help" }, "An estimate from your answers in this browser, not a grade. First attempts count most, harder questions and constructions a little more, and recent answers count more than old ones. What you do with help (a hint, or the companion's feedback on earlier tries) and an answer put right later count as progress, never against you; \u201cDemonstrated\u201d asks for different questions answered on your own. Predictions do not count."));
    if (map.next) view.append(nextStep(app, s, map.next));
    if (map.unanswerable) view.append(el("p", { class: "help" }, `${map.unanswerable} ${map.unanswerable === 1 ? "topic has" : "topics have"} no questions yet and ${map.unanswerable === 1 ? "is" : "are"} not shown.`));

    const sectionName = new Map();
    for (const u of app.index.units) if (u.sec && !sectionName.has(u.sec)) sectionName.set(u.sec, u.section);
    // One group per chapter (open for the chapter being read, or when there
    // is only one), and within it one list per section.
    const chapters = new Map();
    for (const r of map.rows) {
        const ch = r.topic.chapter || 0;
        if (!chapters.has(ch)) chapters.set(ch, new Map());
        const secs = chapters.get(ch);
        if (!secs.has(r.topic.section)) secs.set(r.topic.section, []);
        secs.get(r.topic.section).push(r);
    }
    const row = (r) => {
        const t = r.topic;
        const meter = el("span", { class: "meter", "aria-hidden": "true" }, ...[0, 1, 2].map((i) => el("span", { class: i < SEGMENTS[r.state] ? "seg on" : "seg" })));
        const go = el("button", { type: "button", class: "tiny", "aria-label": `${ACTION[r.state]}: concept questions on ${untex(t.name)}` }, ACTION[r.state]);
        go.addEventListener("click", () => app.setMode("quiz", { topic: t.key }));
        return el("li", { class: `topic-row state-${r.state}` },
            el("div", { class: "topic-head" }, el("span", { class: "topic-name math names" }, t.name), meter),
            el("p", { class: "topic-state" }, el("strong", {}, STATES[r.state]), r.notes && r.notes.length ? ` (${r.notes.join("; ")})` : ""),
            el("p", { class: "evidence" }, evidenceText(r)),
            el("div", { class: "actions" }, go));
    };
    for (const [ch, secs] of chapters) {
        const rows = [...secs.values()].flat();
        const c = { new: 0, review: 0, developing: 0, demonstrated: 0 };
        for (const r of rows) c[r.state]++;
        const summary = el("summary", {}, el("span", { class: "chapter-name" }, ch ? `Chapter ${ch}` : "Topics", CHAPTER_NAMES[ch] ? `: ${CHAPTER_NAMES[ch]}` : "", ch === chapter ? " (the chapter you are reading)" : ""), " ",
            el("span", { class: "chapter-counts" }, ["demonstrated", "developing", "review", "new"].filter((k) => c[k]).map((k) => `${c[k]} ${STATES[k].toLowerCase()}`).join(", ")));
        const group = el("details", { class: "mastery-chapter", open: chapters.size === 1 || ch === chapter || (!chapter && ch === [...chapters.keys()][0]) }, summary);
        for (const [sec, list] of secs) group.append(el("h4", { class: "mastery-section math" }, sectionName.get(sec) || sec), el("ul", { class: "mastery-list" }, ...list.map(row)));
        view.append(group);
    }
    return view;
}

// What is left to do on a topic in this tab (December 14, 2026, after the
// live review: My study once promised two concept questions on a topic
// whose questions had all been asked in this tab, and the quiz could only
// offer to start again).  fresh: concept questions never answered and not
// yet asked in this tab; harder: the fresh ones at level 2; again: asked in
// an earlier session but not yet in this tab (a repeat shows whether the
// topic has stayed; My study counts each question by its first answer, so
// it is never new evidence).  The other kinds of work on the topic come
// with it, each only if it can be opened.
function leftOn(app, s, t) {
    const asked = new Set(readJSON(QUIZ_STATE, sessionStorage).asked || []);
    const answered = s.first || {};
    const qs = app.content.quiz.filter((q) => q.topic === t.key);
    const open = qs.filter((q) => !asked.has(q.id));
    const fresh = open.filter((q) => !(q.id in answered));
    const claim = (app.content.construct || []).find((c) => c.topic === t.key && CONSTRUCT[c.id] && !((s.construct || {})[c.id] || {}).done);
    return {
        questions: qs.length,
        fresh: fresh.length,
        harder: fresh.filter((q) => q.level >= 2).length,
        again: open.length - fresh.length,
        practice: (t.practice || [])[0] || null,
        claim: claim || null,
        activity: (app.content.explore || []).find((a) => a.topic === t.key && !(s.explore || {})[a.id]) || null,
    };
}

// The buttons that open work on a topic: a practice problem, a
// construction not yet done, a Predict-Explore-Explain activity not yet
// done.  Never a button to another topic.
function topicWork(app, left, kinds = ["practice", "claim", "activity"]) {
    const { el } = app;
    const out = [];
    if (left.practice && kinds.includes("practice")) {
        const b = el("button", { type: "button", class: "small" }, "A practice problem");
        b.addEventListener("click", () => app.setMode("quiz", { practice: left.practice.split("/")[0] }));
        out.push(b);
    }
    if (left.claim && kinds.includes("claim")) {
        const b = el("button", { type: "button", class: "small" }, `${kindOf(left.claim.id) === "example" ? "Construct an example" : "Construct a counterexample"}: ${plainText(left.claim.title)}`);
        b.addEventListener("click", () => app.setMode("quiz", { construct: left.claim.id }));
        out.push(b);
    }
    if (left.activity && kinds.includes("activity")) {
        const b = el("button", { type: "button", class: "small" }, `Predict, explore, explain: ${plainText(left.activity.title)}`);
        b.addEventListener("click", () => app.setMode("visualize", { explore: left.activity.id }));
        out.push(b);
    }
    return out;
}

// Asking a topic's concept questions again, on purpose: they leave the list
// of questions asked in this tab, and nothing else changes (the score of
// the session stays; My study still counts each question by its first answer).
function askAgain(app, t) {
    const state = readJSON(QUIZ_STATE, sessionStorage);
    const ids = new Set(app.content.quiz.filter((q) => q.topic === t.key).map((q) => q.id));
    state.asked = (state.asked || []).filter((id) => !ids.has(id));
    if (state.last && ids.has(state.last.id)) state.last = null;
    writeJSON(QUIZ_STATE, state, sessionStorage);
}

const REPEAT_NOTE = "A question answered again shows whether the topic has stayed; My study counts each question by its first answer.";

function nextStep(app, s, next) {
    const { el } = app;
    const r = next.row, t = r.topic;
    const unit = (t.units || []).map((id) => app.byId.get(id)).find(Boolean);
    const read = () => (unit ? app.noteLink(unit, (({ kind, rest }) => `${kind}${rest ? " " + rest : ""}`)(app.titleOf(unit)), { class: "math" }) : null);
    const left = leftOn(app, s, t);
    const box = el("div", { class: `next-step state-${r.state}` }, el("h4", {}, "Suggested next step"));
    const p = el("p", { class: "math" });
    const name = () => el("strong", { class: "math names" }, t.name);
    // What the concept questions can still give, in words; `ask` is the
    // label of the button that opens them (null: none can be opened).
    let ask = null, repeat = false;
    const link = read();
    if (next.kind === "review" || next.kind === "start") {
        const verb = next.kind === "review" ? "Review" : "Start";
        p.append(`${verb} `, name(), next.kind === "start" && t.section === app.ctx.sec ? ", in the section you are reading" : "");
        let then = "";
        if (left.fresh >= 2 && next.kind === "review") { then = "answer two new concept questions on it"; ask = "Concept questions on it"; }
        else if (left.fresh >= 1) { then = left.fresh === 1 && next.kind === "review" ? "answer the one new concept question left on it" : "try a concept question"; ask = "Concept questions on it"; }
        else if (left.again >= 1) { then = "answer again a concept question you have met before"; ask = "Questions on it again"; repeat = true; }
        else if (left.questions) { then = ""; repeat = true; }
        if (link) p.append(": read ", link, then ? `, then ${then}.` : ".");
        else p.append(then ? `: ${then}.` : ".");
        if (left.questions && !left.fresh && !left.again) p.append(" You have answered every concept question on it in this tab.");
        if (!left.questions) p.append(` It has no concept questions${left.practice || left.claim || left.activity ? ": the work below is on it." : "."}`);
    } else if (next.kind === "strengthen") {
        p.append("Strengthen ", name(), ": ");
        if (!r.facts.harderRight) {
            if (left.harder) { p.append("answer a harder concept question on it."); ask = "A harder question on it"; }
            else if (left.claim || left.activity) p.append("no harder concept question is left on it in this tab; a construction or a Predict-Explore-Explain activity on it counts as harder work.");
            else if (left.fresh) { p.append("answer a new concept question on it."); ask = "Concept questions on it"; }
            else { p.append("you have answered every concept question on it in this tab."); repeat = !!left.questions; }
        } else if (left.fresh >= 2) { p.append("answer two more new concept questions on it."); ask = "Concept questions on it"; }
        else if (left.fresh === 1) { p.append("answer the one new concept question left on it."); ask = "Concept questions on it"; }
        else { p.append(`no new concept question is left on it in this tab${left.practice || left.claim || left.activity ? "; the work below is new" : ""}.`); repeat = !!(left.questions && !left.again); if (left.again) ask = "Questions on it again"; }
        if (link) p.append(" To read first: ", link, ".");
    } else {
        p.append("Every topic here is demonstrated. ", name(), ` was answered longest ago (${ago(r.facts.last)}): check that it has stayed.`);
        if (left.fresh || left.again) ask = "Questions on it";
        else repeat = !!left.questions;
    }
    box.append(p);
    const actions = el("div", { class: "actions" });
    if (ask) {
        const b = el("button", { type: "button", class: "small" }, ask);
        b.addEventListener("click", () => app.setMode("quiz", { topic: t.key }));
        actions.append(b);
    }
    // (to review a topic with new questions left: the questions, and an
    // activity on it; the practice and the constructions come after)
    actions.append(...topicWork(app, left, next.kind === "review" && left.fresh >= 2 ? ["activity"] : undefined));
    if (repeat && !ask) {
        const b = el("button", { type: "button", class: "small" }, "Ask its questions again");
        b.addEventListener("click", () => { askAgain(app, t); app.setMode("quiz", { topic: t.key }); });
        actions.append(b);
    }
    if (repeat || ask === "Questions on it again") box.append(el("p", { class: "help" }, REPEAT_NOTE));
    box.append(actions);
    return box;
}

const studyMode = {
    title: "My study",
    render(body, app) {
        const { el, study } = app;
        const draw = async () => {
            body.textContent = "";
            const s = study.load();
            const topics = app.content.topics;
            body.append(el("p", { class: "help" }, "Kept only in this browser, on this device. Nothing is sent anywhere, and you can clear it at any time."));

            body.append(masteryView(app, s));

            // The answers behind the map, for a student who wants the numbers.
            const tried = topics.filter((t) => s.quiz[t.key]);
            const practiced = Object.entries(s.practice);
            if (tried.length || practiced.length) {
                const behind = el("details", { class: "behind" }, el("summary", {}, "The answers behind the map"));
                if (tried.length) {
                    // "Right at first" is the first-attempt accuracy, hints or not;
                    // how many of those were given with a hint is beside it.
                    behind.append(el("table", { class: "progress-table" }, el("caption", {}, "Concept questions by topic"),
                        el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Topic"), el("th", { scope: "col" }, "Right at first"), el("th", { scope: "col" }, "Of these, with a hint"), el("th", { scope: "col" }, "Missed at first"), el("th", { scope: "col" }, "Corrected later"))),
                        el("tbody", {}, ...tried.map((t) => el("tr", {}, el("th", { scope: "row", class: "math names" }, t.name), el("td", {}, String(s.quiz[t.key].right)), el("td", {}, String(s.quiz[t.key].hinted || 0)), el("td", {}, String(s.quiz[t.key].wrong)), el("td", {}, String(s.quiz[t.key].corrected || 0)))))));
                }
                if (practiced.length) {
                    behind.append(el("h4", {}, "Practice problems"),
                        el("ul", {}, ...practiced.map(([k, p]) => el("li", { class: "math" }, `${app.E.PRACTICE_KINDS[k] || k}: ${p.right} right at the first attempt, ${p.wrong} missed${p.corrected ? ` (${p.corrected} corrected later)` : ""}`))));
                }
                body.append(behind);
            }
            const explored = (app.content.explore || []).filter((a) => s.explore[a.id]);
            if (explored.length) {
                body.append(el("h3", { class: "results-heading" }, "Predict, explore, explain"),
                    el("p", { class: "help" }, "A prediction is a guess made before looking, so it is not counted as right or wrong; the follow-up questions count in the mastery map."),
                    el("ul", {}, ...explored.map((a) => {
                        const e = s.explore[a.id];
                        const go = el("button", { type: "button", class: "tiny", "aria-label": `Do the activity ${untex(a.title)} again` }, "Again");
                        go.addEventListener("click", () => app.setMode("visualize", { explore: a.id }));
                        return el("li", { class: "math" }, `${a.title}: done ${e.tries === 1 ? "once" : `${e.tries} times`}; your prediction matched what you saw ${e.matched} of ${e.tries} ${e.tries === 1 ? "time" : "times"} `, go);
                    })));
            }
            // Constructions that were checked at least once (a hint alone is not a try).
            const built = (app.content.construct || []).filter((c) => ((s.construct || {})[c.id] || {}).tries);
            if (built.length) {
                body.append(el("h3", { class: "results-heading" }, "Constructions"),
                    el("p", { class: "help" }, "Counterexamples and examples you built. A construction that fails a condition is part of the search and is not counted as a mistake. One accepted at the first try, without a hint, counts in the mastery map as a harder question answered on your own; one completed with a hint, or after feedback on earlier tries, counts as progress. Each task counts once."),
                    el("ul", {}, ...built.map((c) => {
                        const r = s.construct[c.id];
                        const example = kindOf(c.id) === "example";
                        const go = el("button", { type: "button", class: "tiny", "aria-label": `${r.done ? "Construct another one" : "Go on"}: ${plainText(c.title)}` }, r.done ? "Again" : "Go on");
                        go.addEventListener("click", () => app.setMode("quiz", { construct: c.id }));
                        const after = r.after || r.tries;
                        // How the first accepted construction was reached; an
                        // older record does not say whether the hint was open.
                        const hint = r.h === 1 ? ", with a hint" : r.h === 0 ? ", without a hint" : after === 1 ? "; assistance unknown (recorded before hints were recorded)" : "";
                        const how = r.done ? `${example ? "completed" : "constructed"} (${after === 1 ? "at the first try" : `at try ${after}, after feedback`}${hint})`
                            : `not yet (${r.tries === 1 ? "one construction" : `${r.tries} constructions`} checked${r.hint ? ", hint opened" : ""})`;
                        return el("li", { class: "math" }, `${example ? "Example" : "Counterexample"}: ${c.title}: ${how} `, go);
                    })));
            }
            const hinted = Object.entries(s.hints).map(([id, level]) => [app.byId.get(id), level]).filter(([u]) => u);
            if (hinted.length) {
                body.append(el("h3", { class: "results-heading" }, "Problems you asked hints for (by the example they resembled)"),
                    el("ul", {}, ...hinted.map(([u, level]) => el("li", { class: "math" }, app.noteLink(u, `${u.label} ${u.title}`), ` — ${level === 2 ? "both hints" : "hint 1"}`))));
            }
            const saved = el("section", { "aria-labelledby": "saved-title" }, el("h3", { id: "saved-title", class: "results-heading" }, "Saved"));
            if (s.bookmarks.length) {
                const ul = el("ul", { class: "study-list" });
                for (const b of s.bookmarks) {
                    const u = app.byId.get(b.id) || b;
                    const rm = el("button", { type: "button", class: "tiny", "aria-label": `Remove ${b.label} from Saved` }, "Remove");
                    rm.addEventListener("click", () => { study.toggleBookmark(b); draw(); app.say("Removed."); });
                    ul.append(el("li", { class: "math" }, u.page ? app.noteLink(u, `${b.label}${b.title ? " " + b.title : ""}`) : b.label, " ", rm));
                }
                saved.append(ul);
            } else {
                saved.append(el("p", {}, "Use Save on any result to keep it here."));
            }
            body.append(saved);

            const clear = el("button", { type: "button", class: "small danger" }, "Clear my study history");
            let armed = false;
            clear.addEventListener("click", () => {
                if (!armed) {
                    armed = true;
                    clear.textContent = "Yes, clear everything";
                    app.say("Press again to clear your study history.");
                    setTimeout(() => { armed = false; clear.textContent = "Clear my study history"; }, 6000);
                    return;
                }
                study.clear();
                try { localStorage.removeItem(HINTS); sessionStorage.removeItem(QUIZ_STATE); } catch (e) {}
                app.say("Your study history is cleared.");
                draw();
            });
            body.append(el("div", { class: "actions" }, clear));
            await app.typeset(body);
        };
        draw();
    },
};

export const MODES = { hint, quiz, visualize, connect, check, prereq, study: studyMode };
