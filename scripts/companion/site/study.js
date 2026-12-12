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

const empty = () => ({ bookmarks: [], quiz: {}, answered: {}, hints: {}, practice: {} });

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

    // One concept question answered.
    recordQuiz(question, right) {
        const s = this.load();
        const t = (s.quiz[question.topic] = s.quiz[question.topic] || { right: 0, wrong: 0, last: 0, lastRight: true });
        if (right) t.right++; else t.wrong++;
        t.last = Date.now();
        t.lastRight = right;
        s.answered[question.id] = right ? 1 : 0;
        this.save(s);
    },

    recordPractice(kind, right) {
        const s = this.load();
        const p = (s.practice[kind] = s.practice[kind] || { right: 0, wrong: 0 });
        if (right) p.right++; else p.wrong++;
        this.save(s);
    },

    recordHint(exampleId, level) {
        const s = this.load();
        s.hints[exampleId] = Math.max(s.hints[exampleId] || 0, level);
        this.save(s);
    },

    // Topics to work on next: answered wrong more than right, most recent first.
    weakTopics(topics) {
        const s = this.load();
        return topics
            .map((t) => ({ topic: t, stats: s.quiz[t.key] || { right: 0, wrong: 0, last: 0 } }))
            .filter((x) => x.stats.wrong > 0 && (x.stats.wrong >= x.stats.right || x.stats.lastRight === false))
            .sort((a, b) => (b.stats.wrong - b.stats.right) - (a.stats.wrong - a.stats.right) || b.stats.last - a.stats.last);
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
