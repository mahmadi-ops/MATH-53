// The student's study history and settings, kept in this browser only
// (localStorage), never sent anywhere, and cleared with one button.
// See scripts/COMPANION.md.

const KEY = "m53-companion-study";
const SETTINGS = "m53-companion-settings";

function read(key, fallback) {
    try {
        const v = JSON.parse(localStorage.getItem(key) || "null");
        return v && typeof v === "object" ? v : fallback;
    } catch (e) {
        return fallback;
    }
}
function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
}

// answered: the first attempt ever at each question (1 right, 0 missed);
// current: where the student stands on it now (1 right, 0 not); revealed:
// the questions whose right answer was shown.  (An older history may have
// answered = 2 for "missed, then put right"; mastery.js still reads it.)
// construct: the counterexamples (construct.js), by task: how many
// constructions were checked, and when the first one was accepted.
const empty = () => ({ bookmarks: [], quiz: {}, answered: {}, current: {}, revealed: {}, hints: {}, practice: {}, explore: {}, construct: {}, log: [] });

// Every answer, with its time, for the mastery map (mastery.js), which
// weighs recent answers more.  The oldest entries go beyond this many.
const LOG_SIZE = 600;
function logIt(s, entry) {
    s.log = s.log || [];
    s.log.push(Object.assign(entry, { t: Date.now() }));
    if (s.log.length > LOG_SIZE) s.log.splice(0, s.log.length - LOG_SIZE);
}

export const study = {
    load() { return Object.assign(empty(), read(KEY, {})); },
    save(s) { write(KEY, s); },
    clear() {
        try { localStorage.removeItem(KEY); } catch (e) {}
    },

    isBookmarked(id) { return this.load().bookmarks.some((b) => b.id === id); },
    toggleBookmark(unit) {
        const s = this.load();
        const i = s.bookmarks.findIndex((b) => b.id === unit.id);
        if (i >= 0) s.bookmarks.splice(i, 1);
        else s.bookmarks.unshift({ id: unit.id, page: unit.page, label: unit.label, title: unit.title || "", kind: unit.kind, when: Date.now() });
        this.save(s);
        return i < 0;
    },

    // The first attempt at a question each time it is asked: `right` and
    // `wrong` count these (what the student could do unaided).  `answered`
    // keeps the very first one; `current` the latest standing.
    recordQuiz(question, right) {
        const s = this.load();
        const t = (s.quiz[question.topic] = s.quiz[question.topic] || { right: 0, wrong: 0, corrected: 0, last: 0, lastRight: true });
        if (right) t.right++; else t.wrong++;
        t.last = Date.now();
        t.lastRight = right;
        if (!(question.id in s.answered)) s.answered[question.id] = right ? 1 : 0;
        s.current[question.id] = right ? 1 : 0;
        logIt(s, { q: question.id, topic: question.topic, lv: question.level || 1, r: right ? 1 : 0 });
        this.save(s);
    },

    // A question first answered wrongly, then answered right on a later
    // attempt in the same sitting: recorded separately, as eventual mastery.
    recordCorrection(question) {
        const s = this.load();
        const t = (s.quiz[question.topic] = s.quiz[question.topic] || { right: 0, wrong: 0, corrected: 0, last: 0, lastRight: true });
        t.corrected = (t.corrected || 0) + 1;
        t.last = Date.now();
        s.current[question.id] = 1;
        logIt(s, { q: question.id, topic: question.topic, c: 1 });
        this.save(s);
    },

    // The right answer of a question was shown: the student has not shown
    // that they know it, and a later right answer is no longer evidence.
    recordReveal(question) {
        const s = this.load();
        s.revealed[question.id] = true;
        s.current[question.id] = 0;
        logIt(s, { q: question.id, topic: question.topic, rv: 1 });
        this.save(s);
    },

    // A practice problem: the first attempt counts as right or wrong; a later
    // right answer to the same problem counts as corrected.
    // `family` narrows a kind for the mastery map (a rotation among the
    // special transformations).
    recordPractice(kind, right, family) {
        const s = this.load();
        const p = (s.practice[kind] = s.practice[kind] || { right: 0, wrong: 0, corrected: 0 });
        if (right) p.right++; else p.wrong++;
        logIt(s, { p: kind, f: family || "", r: right ? 1 : 0 });
        this.save(s);
    },
    recordPracticeCorrection(kind, family) {
        const s = this.load();
        const p = (s.practice[kind] = s.practice[kind] || { right: 0, wrong: 0, corrected: 0 });
        p.corrected = (p.corrected || 0) + 1;
        logIt(s, { p: kind, f: family || "", c: 1 });
        this.save(s);
    },

    // A Predict–Explore–Explain activity: how often it was done, and how
    // often the prediction matched what the picture showed.  Predictions
    // are guesses made before looking, so they never count as mistakes
    // (the mastery map does not count them); the follow-up question is recorded
    // with recordQuiz.
    recordExplore(id, matched) {
        const s = this.load();
        const e = (s.explore[id] = s.explore[id] || { tries: 0, matched: 0, last: 0 });
        e.tries++;
        if (matched) e.matched++;
        e.last = Date.now();
        this.save(s);
    },

    // A construction that was checked (one that could not be read is not
    // recorded).  Building a counterexample is trial and error, so a
    // construction that fails a condition is never counted as a mistake;
    // the first one accepted counts once, as a harder item of its topic
    // (mastery.js).  Returns true when this is that first one.
    recordConstruct(task, accepted) {
        const s = this.load();
        const c = (s.construct[task.id] = s.construct[task.id] || { tries: 0, done: 0, last: 0 });
        c.tries++;
        c.last = Date.now();
        const first = accepted && !c.done;
        if (first) {
            c.done = c.last;
            c.after = c.tries;
            logIt(s, { q: task.id, topic: task.topic, lv: 2, r: 1 });
        }
        this.save(s);
        return first;
    },

    recordHint(exampleId, level) {
        const s = this.load();
        s.hints[exampleId] = Math.max(s.hints[exampleId] || 0, level);
        this.save(s);
    },
};

export const settings = {
    defaults: { style: "any", depth: "standard", focus: false, speak: false },
    load() { return Object.assign({}, this.defaults, read(SETTINGS, {})); },
    set(key, value) {
        const s = this.load();
        s[key] = value;
        write(SETTINGS, s);
        return s;
    },
};
