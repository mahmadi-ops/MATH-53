// The mastery map of My study (scripts/COMPANION.md): for each topic, an
// estimate of where the student stands, from the answers recorded in this
// browser.  It is a guide, not a grade, and it has not been validated, so
// it is shown as one of four states with the evidence in words, never as a
// percentage.
//
//   new            not started: no answer on the topic yet
//   review         review next: missed more than answered, or the latest
//                  answer was missed (and not put right)
//   developing     answered, but not yet right on enough different questions
//                  and problems, or not yet on a harder one
//   demonstrated   right at the first attempt, without help, on several
//                  different questions or problems (three, or all there are
//                  when a topic has fewer), a harder one among them, and the
//                  latest answer right.  It is "kept" when right first attempts on
//                  different items are at least a week apart; until then it
//                  is shown as recent.
//
// The evidence is a set of items, each counted once: a concept question or
// a follow-up of Predict–Explore–Explain (by its id, however often it is
// asked again: a repeat can be a remembered answer), one practice problem
// (each is made up at random, so each is a new item), or a construction
// (construct.js: a counterexample or an example the student built; a harder
// item, counted once, when a construction is first accepted; constructions
// that fail a condition are trial and error and never count as misses).
//
// Help is kept apart from independent evidence (December 13, 2026).  A
// right answer is "alone" when it was the first attempt and no hint was
// open; a construction when it was accepted at the first readable try with
// no hint.  A right answer given with a hint, and a construction accepted
// after a hint or after the companion's feedback on earlier tries, is
// "helped": it shows progress and is never a penalty, but it is not taken
// for an independent demonstration, and it does not count toward
// "demonstrated", which asks for fresh, different items answered alone.
//
// An item counts by its first attempt: right alone +1 (+1.5 for a harder,
// level 2, item); right with help +0.5; missed −1 (−0.75 for a harder one);
// a missed item answered right later counts +0.5, unless its right answer
// was revealed.  Each is weighted by its age: full weight today, half after
// 21 days, never below 0.35.  Predictions never count.  An answer recorded
// before help was recorded, on a question that has a hint, is "assistance
// unknown": it counts as it did, and the evidence says so.

export const HALF_LIFE_DAYS = 21;
export const KEPT_DAYS = 7;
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

// How a right answer was reached (an item's `support`):
//   ""               alone
//   "hint"           a hint was open before the first answer
//   "feedback"       a construction accepted after feedback on earlier tries
//   "hint+feedback"  both
//   "unknown"        recorded before help was recorded: counted as before
export const HELPED = 0.5;
export const alone = (it) => it.right && (!it.support || it.support === "unknown");
export const helped = (it) => it.right && !alone(it);
const base = (it) => (helped(it) ? HELPED : it.right ? (it.level >= 2 ? 1.5 : 1) : -(it.level >= 2 ? 0.75 : 1));

// h: 1 a hint was open, 0 it was not, undefined not recorded.
export function questionSupport(h, hasHint) {
    if (h === 1 || h === true) return "hint";
    return h === undefined || h === null ? (hasHint ? "unknown" : "") : "";
}
// tries: readable constructions checked until the first one accepted
// (0 when not recorded).
export function constructionSupport(h, tries) {
    const fed = tries > 1;
    if (h === 1 || h === true) return fed ? "hint+feedback" : "hint";
    if (fed) return "feedback";
    return h === 0 || h === false ? "" : "unknown";
}

// An item: { kind, id, level, right (its first attempt), t (then), support
// (how a right first attempt was reached), corrected (put right later,
// without a reveal), tCorrected, latestRight (where it stands after its
// latest answer), tLatest, repeats (times it was asked again), revealed }.
function newItem(kind, id, level, right, t, support = "") {
    return { kind, id, level, right, t, support: right ? support : "", corrected: false, tCorrected: 0, latestRight: right, tLatest: t, repeats: 0, revealed: false };
}
function later(it, right, t) {
    it.latestRight = right;
    it.tLatest = Math.max(it.tLatest, t);
    if (right && !it.right && !it.revealed && !it.corrected) { it.corrected = true; it.tCorrected = t; }
}

// The first attempt ever at each question, by its id:
//   { t, r, h, c, rv }  when; right (1) or missed (0); its hint open (1), not
//   (0), or not recorded (absent); when it was put right later; when its
//   answer was revealed.
// The permanent record of the history (s.first, study.js) is the authority:
// the log holds the latest 600 answers only, and a question answered again
// after its first attempt has left the log must not be read as answered for
// the first time.  For a history older than that record, the first attempt
// is put together from what the history does keep for good: `answered` (the
// first attempt's correctness), `assist` (its hint), `revealed`, `current`.
// The log's earliest entry for a question is taken for its first attempt
// only when it agrees with `answered`; its time is then the time kept
// (0: not known any more).
export function firstAttempts(s) {
    const out = {};
    const kept = s.first || {};
    const earliest = new Map(), marks = new Map();
    for (const e of s.log || []) {
        if (!e.q) continue;
        if (e.rv || e.c) {
            const m = marks.get(e.q) || {};
            if (e.rv && !m.rv) m.rv = e.t || 1;
            if (e.c && !m.c) m.c = e.t || 1;
            marks.set(e.q, m);
        } else if (!earliest.has(e.q)) earliest.set(e.q, e);
    }
    const made = s.construct || {};
    for (const id of new Set([...Object.keys(kept), ...Object.keys(s.answered || {}), ...earliest.keys()])) {
        if (kept[id]) { out[id] = kept[id]; continue; }
        if (made[id] && !(id in (s.answered || {}))) continue;      // a construction: its record is s.construct
        const e = earliest.get(id), status = (s.answered || {})[id], known = status !== undefined;
        const r = known ? (status === 1 ? 1 : 0) : e && e.r ? 1 : 0;
        const original = !!e && e.f !== 0 && (!known || !!e.r === (r === 1));
        const f = { t: original ? e.t || 0 : 0, r };
        const assist = (s.assist || {})[id];
        const h = assist !== undefined ? assist : original ? e.h : undefined;
        if (h !== undefined && h !== null) f.h = h ? 1 : 0;
        const m = marks.get(id) || {};
        if ((s.revealed || {})[id] || m.rv) f.rv = m.rv || f.t || 1;
        if (!r && (m.c || status === 2 || ((s.current || {})[id] === 1 && !f.rv))) f.c = m.c || f.t || 1;
        out[id] = f;
    }
    return out;
}

// The items of each topic, oldest first.  `content` is content.json
// (topics, quiz, explore); `s` is the study history (study.load()).
export function answersByTopic(s, content) {
    const byTopic = new Map(content.topics.map((t) => [t.key, []]));
    const quizById = new Map((content.quiz || []).map((q) => [q.id, q]));
    const followTopic = new Map((content.explore || []).map((a) => [`${a.id}:followup`, a.topic]));
    const practiceTopics = (kind, family) => content.topics.filter((t) => (t.practice || []).some((p) => p === kind || (family && p === `${kind}/${family}`))).map((t) => t.key);
    const add = (topic, it) => { if (byTopic.has(topic)) byTopic.get(topic).push(it); };
    const constructTopic = new Map((content.construct || []).map((c) => [c.id, c.topic]));
    const hasHint = new Set((content.quiz || []).filter((q) => q.hint).map((q) => q.id));
    const built = s.construct || {};
    const questions = new Map();   // id -> its item (one per question)
    const loggedPractice = {};
    const lastPractice = new Map();   // kind/family -> the items of its latest problem
    // Questions: one item each, from the permanent record of its first
    // attempt (firstAttempts), whatever the log still holds.
    const firsts = firstAttempts(s);
    const topicInLog = new Map();
    for (const e of s.log || []) if (e.q && e.topic && !topicInLog.has(e.q)) topicInLog.set(e.q, e);
    for (const [id, f] of Object.entries(firsts)) {
        if (constructTopic.has(id)) continue;
        const q = quizById.get(id), seen = topicInLog.get(id);
        const topic = q ? q.topic : followTopic.get(id) || (seen && seen.topic);
        if (!topic) continue;
        // (a first attempt whose time is not known any more is dated by the
        // topic's last answer, as it was before)
        const t = f.t || (s.quiz && s.quiz[topic] && s.quiz[topic].last) || 0;
        const it = newItem("question", id, q ? q.level : (seen && seen.lv) || 2, f.r === 1, t, questionSupport(f.h, hasHint.has(id)));
        if (!f.t) it.old = true;
        if (f.rv) { it.revealed = true; it.latestRight = false; it.tLatest = Math.max(it.tLatest, f.rv > 1 ? f.rv : t); }
        if (f.c && !it.right && !it.revealed) later(it, true, f.c > 1 ? f.c : t);
        questions.set(id, it);
        add(topic, it);
    }
    // The log: what came after the first attempt (a question asked again, a
    // correction, a reveal), the first accepted constructions, and the
    // practice problems.  An answer entry is the first attempt itself when
    // it says so (f: 1), or, in an older log, when it is not later than it.
    for (const e of s.log || []) {
        const t = e.t || 0;
        if (e.q) {
            let it = questions.get(e.q);
            if (e.rv) { if (it) { it.revealed = true; it.latestRight = false; it.tLatest = Math.max(it.tLatest, t); } continue; }
            if (e.c) { if (it) later(it, true, t); continue; }
            if (!it) {
                // A construction (logged once, when first accepted).
                if (!constructTopic.has(e.q)) continue;
                const rec = built[e.q] || {};
                it = newItem("construction", e.q, e.lv || 1, !!e.r, t, constructionSupport(e.h !== undefined ? e.h : rec.h, e.n || rec.after || 0));
                questions.set(e.q, it);
                add(e.topic, it);
            } else if (it.kind === "construction" || e.f === 0 || (e.f !== 1 && t > it.t)) {
                // Asked again: not new evidence, but it says where the student stands now.
                it.repeats++;
                later(it, !!e.r, t);
            }
        } else if (e.p) {
            const key = `${e.p}/${e.f || ""}`;
            if (e.c) { for (const it of lastPractice.get(key) || []) later(it, true, t); continue; }
            const c = (loggedPractice[e.p] = loggedPractice[e.p] || { right: 0, wrong: 0 });
            if (e.r) c.right++; else c.wrong++;
            // One practice problem can be evidence for more than one topic.
            const copies = practiceTopics(e.p, e.f).map((topic) => {
                const it = newItem("practice", e.p, 1, !!e.r, t);
                add(topic, it);
                return it;
            });
            lastPractice.set(key, copies);
        }
    }
    // Counterexamples accepted before the log's oldest entry.
    for (const [id, c] of Object.entries(s.construct || {})) {
        if (!c.done || questions.has(id) || !constructTopic.has(id)) continue;
        add(constructTopic.get(id), Object.assign(newItem("construction", id, 2, true, c.done, constructionSupport(c.h, c.after || 0)), { old: true }));
    }
    for (const [kind, p] of Object.entries(s.practice || {})) {
        const c = loggedPractice[kind] || { right: 0, wrong: 0 };
        const extra = [[true, Math.max(0, p.right - c.right)], [false, Math.max(0, p.wrong - c.wrong)]];
        for (const [right, n] of extra) for (let i = 0; i < n; i++) for (const topic of practiceTopics(kind)) add(topic, Object.assign(newItem("practice", kind, 1, right, 0), { old: true }));
    }
    for (const list of byTopic.values()) list.sort((a, b) => a.t - b.t);
    return byTopic;
}

// How many different items a topic offers (its concept questions and
// follow-ups, and without limit if it has practice problems), and the most
// its items can score; demonstrated asks for 2.5, or for 5/7 of that most
// when this is less (a topic with two questions only): see topicState,
// which sets aside the items done with help.
const constructions = (topic, content) => (content.construct || []).filter((c) => c.topic === topic.key).length;
function itemsAvailable(topic, content) {
    const questions = (content.quiz || []).filter((q) => q.topic === topic.key).length + (content.explore || []).filter((a) => a.topic === topic.key).length
        + constructions(topic, content);
    return (topic.practice || []).length ? Infinity : questions;
}
function bestScore(topic, content) {
    if ((topic.practice || []).length) return Infinity;
    return (content.quiz || []).filter((q) => q.topic === topic.key).reduce((k, q) => k + (q.level >= 2 ? 1.5 : 1), 0)
        + 1.5 * (content.explore || []).filter((a) => a.topic === topic.key).length + 1.5 * constructions(topic, content);
}

// The state of one topic from its items.
export function topicState(topic, items, content, now = Date.now()) {
    const hasHarder = (content.quiz || []).some((q) => q.topic === topic.key && q.level >= 2) || (content.explore || []).some((a) => a.topic === topic.key)
        || constructions(topic, content) > 0;
    // At least two different items, whatever the topic offers: a single
    // question is never enough to show mastery.
    const available = itemsAvailable(topic, content);
    // Demonstrated asks for a score of 2.5: three items right today score
    // 3.5 (one of them harder), and stay above 2.5 until their weights fall
    // under 5/7, in about ten days.  A topic with fewer items cannot score
    // 2.5 for long, or at all, so it is asked for the same share, 5/7, of
    // the most it can score (all its items right, counted below, with the
    // same allowance for age).  Without this a topic with two items left
    // "demonstrated" minutes after the second answer.
    const n = items.length;
    // Right alone (what "demonstrated" is judged on), and right with help.
    const rightItems = items.filter(alone);
    const helpedItems = items.filter(helped);
    // What is left to answer for the first time: the topic's questions,
    // follow-ups and constructions not attempted yet (practice problems are
    // made up anew each time, so they never run out).
    const attempted = new Set(items.filter((a) => a.kind !== "practice").map((a) => a.id));
    const offered = [
        ...(content.quiz || []).filter((q) => q.topic === topic.key).map((q) => ({ id: q.id, harder: q.level >= 2 })),
        ...(content.explore || []).filter((a) => a.topic === topic.key).map((a) => ({ id: `${a.id}:followup`, harder: true })),
        ...(content.construct || []).filter((c) => c.topic === topic.key).map((c) => ({ id: c.id, harder: true })),
    ].filter((x) => !attempted.has(x.id));
    const fresh = (topic.practice || []).length ? Infinity : offered.length;
    // An item done with help cannot be answered alone any more, so it is
    // set aside: the label is judged on the other items, as for a topic that
    // never had it.  "Three, or all there are" counts the items right alone
    // and those still to answer; the bar is the same share (5/7) of the most
    // those items can score.  Two different items alone remain the least.
    const need = Math.max(2, Math.min(3, rightItems.length + fresh));
    const worth = (a) => (a.level >= 2 ? 1.5 : 1);
    const bar = Math.min(2.5, (bestScore(topic, content) - helpedItems.reduce((k, a) => k + worth(a), 0)) * (2.5 / 3.5)) - 1e-9;
    const facts = {
        n,
        need,
        right: rightItems.length,
        harderRight: rightItems.filter((a) => a.level >= 2).length,
        helped: helpedItems.length,
        helpedHarder: helpedItems.filter((a) => a.level >= 2).length,
        hinted: helpedItems.filter((a) => a.kind !== "construction").length,
        unknown: rightItems.filter((a) => a.support === "unknown").length,
        missed: items.filter((a) => !a.right).length,
        corrected: items.filter((a) => a.corrected).length,
        practice: items.filter((a) => a.kind === "practice").length,
        constructed: rightItems.filter((a) => a.kind === "construction" && !a.support).length,
        constructedUnknown: rightItems.filter((a) => a.kind === "construction" && a.support === "unknown").length,
        constructedHelped: helpedItems.filter((a) => a.kind === "construction").map((a) => a.support),
        fresh,
        freshHarder: offered.filter((x) => x.harder).length,
        repeats: items.reduce((k, a) => k + (a.repeats || 0), 0),
        last: n ? Math.max(...items.map((a) => a.tLatest || a.t)) : 0,
    };
    if (!n) return { state: "new", net: 0, facts, notes: [] };
    // Whether the label can still be reached: enough items left to answer
    // alone, a harder one among them if none is right alone yet.
    const reachable = facts.right + facts.fresh >= need && (facts.harderRight > 0 || !hasHarder || facts.freshHarder > 0);
    facts.exhausted = !reachable;
    const score = (w, list = items) => list.reduce((sum, a) => sum + w(a.t) * base(a) + (a.corrected ? w(a.tCorrected) * 0.5 : 0), 0);
    // net: everything, help included (progress; the order of the next steps).
    // The label is judged without the items done with help.
    const unaided = items.filter((a) => !helped(a));
    const net = score((t) => weight(t, now));
    const netAlone = score((t) => weight(t, now), unaided);
    const rawNet = score(() => 1, unaided);
    const latest = items.reduce((x, a) => ((a.tLatest || a.t) >= (x.tLatest || x.t) ? a : x));
    const latestMissed = !latest.latestRight;
    const enough = facts.right >= need;
    const harderOk = facts.harderRight > 0 || !hasHarder;
    const demonstratedBy = (sc) => sc >= bar && enough && harderOk && !latestMissed;
    let state;
    // Review next when the misses come close to outweighing the rest (net at
    // most 0.25; a miss put right counts as half a miss, so one right answer
    // and one miss put right, 1 - 1 + 0.5 = 0.5, is Developing, and stays so
    // as the right answer ages for a week or so), or when the latest answer
    // was missed and not put right.  (Before December 13, 2026 the line was
    // 0.5, which sent that balanced record to review.)
    if (facts.missed > 0 && (net <= 0.25 || latestMissed)) state = "review";
    else if (latestMissed) state = "review";
    else if (demonstratedBy(netAlone)) state = "demonstrated";
    else state = "developing";
    // Kept: right first attempts, alone, on different items at least a week apart.
    const times = rightItems.map((a) => a.t).filter(Boolean);
    const span = times.length >= 2 ? Math.max(...times) - Math.min(...times) : 0;
    facts.keptDays = span >= KEPT_DAYS * DAY ? Math.floor(span / DAY) : 0;
    const notes = [];
    if (state === "demonstrated") {
        notes.push(facts.keptDays ? `kept: right again on a new question ${facts.keptDays} days after the first` : "shown recently: a new question on it a week from now will show that it has stayed");
    } else if (state === "developing") {
        const unaidedNote = facts.helped ? ", without a hint" : "";
        if (available < need) notes.push(`this topic has only ${available === 1 ? "one question" : `${available} questions`} so far, not enough to show mastery`);
        else if (demonstratedBy(rawNet)) notes.push("shown before, but a while ago: worth checking again");
        else if (!reachable) notes.push(facts.helped ? "done with help so far: this topic has no other question yet on which to show it without help" : "this topic has no other question yet on which to show it at a first attempt");
        else if (!harderOk) notes.push(facts.helpedHarder ? "the harder item so far was done with help: next, a different harder question or construction on it, on your own" : constructions(topic, content) ? "next: a harder question, or a construction on this topic" : "next: a harder question");
        else if (!enough) notes.push(`next: ${need - facts.right} more ${need - facts.right === 1 ? "question or problem" : "questions or problems"} on it, different from the ones answered${unaidedNote}`);
    }
    const order = items.slice().sort((a, b) => a.t - b.t);
    const lastTwo = order.slice(-2);
    if (facts.missed > 0 && lastTwo.length === 2 && lastTwo.every((a) => a.right) && order.slice(0, -2).some((a) => !a.right)) notes.push("improving: the last two new answers were right");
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

// The evidence of a topic in words.  Right answers given alone, right
// answers given with help and missed ones are named apart.
const HOW = { hint: "with a hint", feedback: "after feedback on earlier tries", "hint+feedback": "with a hint and after feedback" };
export function evidenceText(r, now = Date.now()) {
    const f = r.facts;
    if (!f.n) return "No answers yet.";
    const parts = [];
    // A construction is counted when it is accepted, at whatever try.
    const built = f.constructed || 0, old = f.constructedUnknown || 0, firstRight = f.right - built - old, harder = f.harderRight - built - old;
    const withHelp = f.constructedHelped || [];
    if (firstRight) parts.push(`${firstRight} right at the first attempt${harder > 0 ? ` (${harder} on a harder question)` : ""}`);
    if (built) parts.push(built === 1 ? "a construction accepted at the first try, without a hint" : `${built} constructions accepted at the first try, without a hint`);
    if (old) parts.push(old === 1 ? "a construction accepted" : `${old} constructions accepted`);
    if (f.hinted) parts.push(`${f.hinted} right with a hint`);
    if (withHelp.length === 1) parts.push(`a construction completed ${HOW[withHelp[0]] || "with help"}`);
    else if (withHelp.length) parts.push(`${withHelp.length} constructions completed with help`);
    if (f.missed) parts.push(`${f.missed} missed at the first attempt${f.corrected ? `, ${f.corrected === f.missed ? (f.missed === 1 ? "and" : f.missed === 2 ? "both" : "all") : `${f.corrected} of them`} put right later` : ""}`);
    let text = `${f.n} different ${f.n === 1 ? "question or problem" : "questions and problems"}: ${parts.join("; ")}`;
    if (f.practice) text += f.practice === f.n ? (f.n === 1 ? " (a practice problem)" : " (practice problems)") : `; ${f.practice === 1 ? "one of them a practice problem" : `${f.practice} of them practice problems`}`;
    text += `. Last answered ${ago(f.last, now)}.`;
    if (f.helped) text += " What was done with help shows progress; it is not counted as shown on your own, and never against you.";
    if (f.unknown) text += ` (Assistance unknown for ${f.unknown === 1 ? "one of these" : `${f.unknown} of these`}: recorded before hints were recorded.)`;
    if (f.repeats) text += ` (${f.repeats === 1 ? "A question answered again counts" : "Questions answered again count"} once.)`;
    return text;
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
    // A topic with nothing to answer yet (no question, follow-up or practice
    // problem) is left out of the map.
    const rows = content.topics.filter((t) => itemsAvailable(t, content) > 0).map((t) => Object.assign({ topic: t }, topicState(t, byTopic.get(t.key) || [], content, now)));
    const counts = { new: 0, review: 0, developing: 0, demonstrated: 0 };
    for (const r of rows) counts[r.state]++;
    const here = (r) => opts.chapter && r.topic.chapter === opts.chapter;
    const by = (state, where = () => true) => rows.filter((r) => r.state === state && where(r));
    const needy = (list) => list.sort((a, b) => a.net - b.net || b.facts.last - a.facts.last)[0];
    // (A developing topic with nothing left to answer for the first time is
    // not suggested: more questions on it would not change its state.)
    const open = (r) => !r.facts.exhausted;
    const order = [
        ["review", () => needy(by("review", here))],
        ["review", () => needy(by("review"))],
        ["start", () => by("new", (r) => opts.section && r.topic.section === opts.section)[0]],
        ["strengthen", () => needy(by("developing", (r) => here(r) && open(r)))],
        ["start", () => by("new", here)[0]],
        ["strengthen", () => needy(by("developing", open))],
        ["start", () => by("new")[0]],
        ["check", () => rows.slice().sort((a, b) => a.facts.last - b.facts.last)[0]],
    ];
    let next = null;
    for (const [kind, find] of order) {
        const row = find();
        if (row) { next = { kind, row }; break; }
    }
    return { rows, counts, next, unanswerable: content.topics.length - rows.length };
}
