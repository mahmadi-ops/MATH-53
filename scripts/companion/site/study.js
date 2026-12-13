// The student's study history and settings, kept in this browser only
// (localStorage), never sent anywhere, and cleared with one button.
// See scripts/COMPANION.md.

import { firstAttempts } from "./mastery.js";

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
// construct: the constructions (construct.js), by task: how many
// constructions were checked, and when the first one was accepted.
//
// Help is recorded apart from the answers (December 13, 2026).  Asking for
// a hint is free and never counts against the student; it is recorded so
// that an answer given with help is not taken for one given alone
// (mastery.js):
//   assist[id]         a concept question: 1 if its hint was open at the
//                      first answer ever given to it, 0 if not.  Absent for
//                      an answer older than this record: when the question
//                      has a hint, whether it was used is then unknown.
//   construct[id].hint when the hint of a construction was first opened;
//   construct[id].h    1 if it was open when the first construction was
//                      accepted, 0 if not (absent in an older record);
//   construct[id].after how many readable constructions had been checked
//                      by then, the accepted one included.
// A construction that cannot be read (a format message) is never recorded.
//
// The first attempt at each question is kept for good (December 13, 2026).
// The log below holds the latest 600 answers only; when the first attempt
// at a question had left it, a later repeat was read as that first attempt
// (a hinted answer, or a miss, became a right answer given alone).  So:
//   first[id]   { t, r, h } the first attempt ever at a question: when, right
//               (1) or missed (0), with its hint open (1) or not (0; absent
//               where an older history does not say); then c, when it was
//               put right later, and rv, when its answer was revealed.
//               Written once, and never changed by a later answer.
//   hinted[id]  when the hint of a concept question was first opened.  It
//               is written the moment the hint opens, so it survives leaving
//               the question, another mode, a reload, a new session; an
//               answer given after it is an answer with a hint.
// mastery.js judges by `first`, and reads the log only for what came later.
// A history older than this is completed when it is loaded, from what it
// holds (answered, assist, revealed, current, and the log while it lasts).
const empty = () => ({ bookmarks: [], quiz: {}, answered: {}, current: {}, revealed: {}, assist: {}, first: {}, hinted: {}, hints: {}, practice: {}, explore: {}, construct: {}, log: [] });

// Every answer, with its time, for the mastery map (mastery.js), which
// weighs recent answers more.  The oldest entries go beyond this many.
const LOG_SIZE = 600;
function logIt(s, entry, now = Date.now()) {
    s.log = s.log || [];
    s.log.push(Object.assign(entry, { t: now }));
    if (s.log.length > LOG_SIZE) s.log.splice(0, s.log.length - LOG_SIZE);
}

export const study = {
    // (An older history gets its permanent record of first attempts here;
    // it is saved with the next answer.)
    load() {
        const s = Object.assign(empty(), read(KEY, {}));
        s.first = firstAttempts(s);
        return s;
    },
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
    // help.hint: the question's hint was open before this first attempt.
    // A hint opened earlier, even in another session, counts too (`hinted`).
    // The count of right first attempts is not changed by a hint (it is
    // the first-attempt accuracy); `hinted` in the topic counts those given
    // with one.  The first attempt ever is written to `first`, once: a
    // question answered again adds a log entry (f: 0) and changes nothing
    // in that record.
    recordQuiz(question, right, help = {}) {
        const s = this.load();
        const now = Date.now(), id = question.id;
        const isFirst = !(id in s.answered) && !s.first[id];
        const hinted = !!help.hint || !!s.hinted[id];
        const t = (s.quiz[question.topic] = s.quiz[question.topic] || { right: 0, wrong: 0, corrected: 0, last: 0, lastRight: true });
        if (right) t.right++; else t.wrong++;
        if (right && hinted) t.hinted = (t.hinted || 0) + 1;
        t.last = now;
        t.lastRight = right;
        if (isFirst) {
            s.answered[id] = right ? 1 : 0;
            s.assist[id] = hinted ? 1 : 0;
            s.first[id] = { t: now, r: right ? 1 : 0, h: hinted ? 1 : 0 };
        }
        s.current[id] = right ? 1 : 0;
        logIt(s, { q: id, topic: question.topic, lv: question.level || 1, r: right ? 1 : 0, h: hinted ? 1 : 0, f: isFirst ? 1 : 0 }, now);
        this.save(s);
    },

    // The hint of a concept question was opened: written at once, by the
    // question's id.  Free, and never a penalty.
    recordQuizHint(question) {
        const s = this.load();
        if (!s.hinted[question.id]) s.hinted[question.id] = Date.now();
        this.save(s);
    },
    // When the hint of a question was first opened (0 if never).
    hintOpened(id) { return this.load().hinted[id] || 0; },

    // A question first answered wrongly, then answered right on a later
    // attempt in the same sitting: recorded separately, as eventual mastery.
    recordCorrection(question) {
        const s = this.load();
        const now = Date.now();
        const t = (s.quiz[question.topic] = s.quiz[question.topic] || { right: 0, wrong: 0, corrected: 0, last: 0, lastRight: true });
        t.corrected = (t.corrected || 0) + 1;
        t.last = now;
        s.current[question.id] = 1;
        const f = s.first[question.id];
        if (f && !f.r && !f.c && !f.rv) f.c = now;
        logIt(s, { q: question.id, topic: question.topic, c: 1 }, now);
        this.save(s);
    },

    // The right answer of a question was shown: the student has not shown
    // that they know it, and a later right answer is no longer evidence.
    recordReveal(question) {
        const s = this.load();
        const now = Date.now();
        s.revealed[question.id] = true;
        s.current[question.id] = 0;
        const f = s.first[question.id];
        if (f && !f.rv) f.rv = now;
        logIt(s, { q: question.id, topic: question.topic, rv: 1 }, now);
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
    // recorded).  Building a construction is trial and error, so one that
    // fails a condition is never counted as a mistake.  The first one
    // accepted is logged once, with how it was reached: whether the hint had
    // been opened (h) and how many readable constructions were checked (n).
    // Later acceptances of the same task add nothing.  Returns
    // { first, hint, tries }: whether this is that first acceptance, and how
    // the first acceptance was reached.
    recordConstruct(task, accepted) {
        const s = this.load();
        const c = (s.construct[task.id] = s.construct[task.id] || { tries: 0, done: 0, last: 0 });
        c.tries++;
        c.last = Date.now();
        const first = !!accepted && !c.done;
        if (first) {
            c.done = c.last;
            c.after = c.tries;
            c.h = c.hint ? 1 : 0;
            logIt(s, { q: task.id, topic: task.topic, lv: 2, r: 1, h: c.h, n: c.tries });
        }
        this.save(s);
        return { first, hint: c.h === 1, tries: c.after || c.tries, done: !!c.done };
    },
    // The hint of a construction was opened (free, and never a penalty).
    recordConstructHint(task) {
        const s = this.load();
        const c = (s.construct[task.id] = s.construct[task.id] || { tries: 0, done: 0, last: 0 });
        if (!c.hint) c.hint = Date.now();
        this.save(s);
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
