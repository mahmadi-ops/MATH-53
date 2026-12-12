// The mastery map of My study (scripts/COMPANION.md): for each topic, an
// estimate of where the student stands, from the answers recorded in this
// browser.  It is a guide, not a grade, and it has not been validated, so
// it is shown as one of four states with the evidence in words, never as a
// percentage.
//
//   new            not started: no answer on the topic yet
//   review         review next: missed more than answered, or the latest
//                  answer was missed (and not put right)
//   developing     answered, but not yet shown on a harder question, or not
//                  often enough
//   demonstrated   enough right first attempts, a harder one among them,
//                  and the latest answer right
//
// The evidence: concept questions and the follow-ups of Predict–Explore–
// Explain (first attempts, with their level) and practice problems (mapped
// to topics by `practice` in content/chN.toml).  A right first attempt
// counts 1 (1.5 for a harder, level 2, question); a missed first attempt
// counts -1 (-0.75 for a harder one); putting a missed answer right later
// counts +0.5.  Each answer is weighted by its age: full weight today, half
// after 21 days, never below 0.35.  Predictions are guesses and never count.

export const HALF_LIFE_DAYS = 21;
const FLOOR = 0.35;
const DAY = 864e5;
export const STATES = {
    new: "Not started",
    review: "Review next",
    developing: "Developing",
    demonstrated: "Demonstrated",
};

export function weight(t, now) {
    if (!t) return FLOOR;
    return Math.max(FLOOR, Math.pow(0.5, Math.max(0, now - t) / DAY / HALF_LIFE_DAYS));
}

const points = (it) => (it.right ? (it.level >= 2 ? 1.5 : 1) : -(it.level >= 2 ? 0.75 : 1)) + (it.corrected ? 0.5 : 0);

// The answers of each topic, oldest first.  `content` is content.json
// (topics, quiz, explore); `s` is the study history (study.load()).
export function answersByTopic(s, content) {
    const byTopic = new Map(content.topics.map((t) => [t.key, []]));
    const quizById = new Map((content.quiz || []).map((q) => [q.id, q]));
    const followTopic = new Map((content.explore || []).map((a) => [`${a.id}:followup`, a.topic]));
    const practiceTopics = (kind, family) => content.topics.filter((t) => (t.practice || []).some((p) => p === kind || (family && p === `${kind}/${family}`))).map((t) => t.key);
    const add = (topic, it) => { if (byTopic.has(topic)) byTopic.get(topic).push(it); };
    const logged = new Set();
    const loggedPractice = {};
    const open = new Map();   // the last missed first attempt of a question or practice kind, to mark when it is put right
    for (const e of s.log || []) {
        if (e.q) {
            logged.add(e.q);
            const key = `q:${e.q}`;
            if (e.c) { for (const it of open.get(key) || []) it.corrected = true; open.delete(key); continue; }
            const it = { kind: "question", id: e.q, level: e.lv || 1, right: !!e.r, corrected: false, t: e.t || 0 };
            add(e.topic, it);
            if (!it.right) open.set(key, [it]);
        } else if (e.p) {
            const key = `p:${e.p}/${e.f || ""}`;
            if (e.c) { for (const it of open.get(key) || []) it.corrected = true; open.delete(key); continue; }
            const c = (loggedPractice[e.p] = loggedPractice[e.p] || { right: 0, wrong: 0 });
            if (e.r) c.right++; else c.wrong++;
            // One practice problem can be evidence for more than one topic.
            const copies = practiceTopics(e.p, e.f).map((topic) => {
                const it = { kind: "practice", id: e.p, level: 1, right: !!e.r, corrected: false, t: e.t || 0 };
                add(topic, it);
                return it;
            });
            if (!e.r) open.set(key, copies);
        }
    }
    // Answers recorded before the log existed: what the totals hold beyond
    // the log, dated by the topic's last answer (or as old).
    for (const [id, status] of Object.entries(s.answered || {})) {
        if (logged.has(id)) continue;
        const q = quizById.get(id);
        const topic = q ? q.topic : followTopic.get(id);
        if (!topic) continue;
        const t = (s.quiz && s.quiz[topic] && s.quiz[topic].last) || 0;
        add(topic, { kind: "question", id, level: q ? q.level : 2, right: status === 1, corrected: status === 2, t, old: true });
    }
    for (const [kind, p] of Object.entries(s.practice || {})) {
        const c = loggedPractice[kind] || { right: 0, wrong: 0 };
        const extra = [[true, Math.max(0, p.right - c.right)], [false, Math.max(0, p.wrong - c.wrong)]];
        for (const [right, n] of extra) for (let i = 0; i < n; i++) for (const topic of practiceTopics(kind)) add(topic, { kind: "practice", id: kind, level: 1, right, corrected: false, t: 0, old: true });
    }
    for (const list of byTopic.values()) list.sort((a, b) => a.t - b.t);
    return byTopic;
}

// The state of one topic from its answers.
export function topicState(topic, answers, content, now = Date.now()) {
    const hasHarder = (content.quiz || []).some((q) => q.topic === topic.key && q.level >= 2) || (content.explore || []).some((a) => a.topic === topic.key);
    const n = answers.length;
    const facts = {
        n,
        right: answers.filter((a) => a.right).length,
        harderRight: answers.filter((a) => a.right && a.level >= 2).length,
        missed: answers.filter((a) => !a.right).length,
        corrected: answers.filter((a) => a.corrected).length,
        practice: answers.filter((a) => a.kind === "practice").length,
        last: n ? Math.max(...answers.map((a) => a.t)) : 0,
    };
    if (!n) return { state: "new", net: 0, facts };
    const net = answers.reduce((sum, a) => sum + weight(a.t, now) * points(a), 0);
    const rawNet = answers.reduce((sum, a) => sum + points(a), 0);
    const latest = answers[n - 1];
    const latestMissed = !latest.right && !latest.corrected;
    const demonstratedBy = (score) => score >= 2.5 && (facts.harderRight > 0 || !hasHarder) && latest.right;
    let state;
    if (facts.missed > 0 && (net <= 0.5 || latestMissed)) state = "review";
    else if (demonstratedBy(net)) state = "demonstrated";
    else state = "developing";
    const notes = [];
    if (state === "developing" && demonstratedBy(rawNet)) notes.push("shown before, but a while ago: worth checking again");
    else if (state === "developing" && !facts.harderRight && hasHarder) notes.push("next: a harder question");
    const lastTwo = answers.slice(-2);
    if (facts.missed > 0 && lastTwo.length === 2 && lastTwo.every((a) => a.right) && answers.slice(0, -2).some((a) => !a.right)) notes.push("improving: the last two answers were right");
    return { state, net, facts, notes };
}

export function ago(t, now = Date.now()) {
    if (!t) return "some time ago";
    const days = Math.floor((now - t) / DAY);
    if (days <= 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 14) return `${days} days ago`;
    if (days < 60) return `${Math.round(days / 7)} weeks ago`;
    return "over a month ago";
}

// The evidence of a topic in words.
export function evidenceText(r, now = Date.now()) {
    const f = r.facts;
    if (!f.n) return "No answers yet.";
    const parts = [];
    if (f.right) parts.push(`${f.right} right at the first attempt${f.harderRight ? ` (${f.harderRight} on a harder question)` : ""}`);
    if (f.missed) parts.push(`${f.missed} missed at the first attempt${f.corrected ? `, ${f.corrected === f.missed ? (f.missed === 1 ? "and" : f.missed === 2 ? "both" : "all") : `${f.corrected} of them`} put right later` : ""}`);
    let text = `${f.n} ${f.n === 1 ? "answer" : "answers"}: ${parts.join("; ")}`;
    if (f.practice) text += f.practice === f.n ? (f.n === 1 ? " (a practice problem)" : " (practice problems)") : `; ${f.practice === 1 ? "one of them a practice problem" : `${f.practice} of them practice problems`}`;
    return `${text}. Last answered ${ago(f.last, now)}.`;
}

// The map: every topic with its state, and the suggested next step.
//   { rows: [{ topic, state, net, facts, notes }], counts, next }
// next: { kind: "review" | "strengthen" | "start" | "check", row }
// opts.section and opts.chapter: where the student is reading.  The next
// step looks there first: a topic to review in this chapter, then in
// another; a topic of the section being read not yet started; a topic to
// strengthen in this chapter; a topic of this chapter not yet started; a
// topic to strengthen elsewhere; a topic not started elsewhere; and when
// everything is demonstrated, the topic answered longest ago.
export function masteryMap(s, content, opts = {}) {
    const now = opts.now || Date.now();
    const byTopic = answersByTopic(s, content);
    const rows = content.topics.map((t) => Object.assign({ topic: t }, topicState(t, byTopic.get(t.key) || [], content, now)));
    const counts = { new: 0, review: 0, developing: 0, demonstrated: 0 };
    for (const r of rows) counts[r.state]++;
    const here = (r) => opts.chapter && r.topic.chapter === opts.chapter;
    const by = (state, where = () => true) => rows.filter((r) => r.state === state && where(r));
    const needy = (list) => list.sort((a, b) => a.net - b.net || b.facts.last - a.facts.last)[0];
    const order = [
        ["review", () => needy(by("review", here))],
        ["review", () => needy(by("review"))],
        ["start", () => by("new", (r) => opts.section && r.topic.section === opts.section)[0]],
        ["strengthen", () => needy(by("developing", here))],
        ["start", () => by("new", here)[0]],
        ["strengthen", () => needy(by("developing"))],
        ["start", () => by("new")[0]],
        ["check", () => rows.slice().sort((a, b) => a.facts.last - b.facts.last)[0]],
    ];
    let next = null;
    for (const [kind, find] of order) {
        const row = find();
        if (row) { next = { kind, row }; break; }
    }
    return { rows, counts, next };
}
