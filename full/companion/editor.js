// The matrix editor (scripts/COMPANION.md): an optional grid of entries
// beside a plain-text matrix field.  The grid writes the plain text the
// engine reads ([1 2 | 3; 0 1 | 4]) into the field, which stays visible
// (read-only while the editor is open), so the student always sees what
// will be checked.  Fractions and decimals are typed in a cell as in the
// text (3/4, -0.5); a bar can be put before the last column of an augmented
// matrix; arrow keys and Enter move between cells; for a row reduction,
// the last matrix can be copied as the next step, so that only the rows
// that change need retyping.  Typing the text stays the default; a student
// who opens the editor gets it open on every matrix field from then on
// (remembered in this browser), until they choose "Type it instead".

const MAX = 6;

// What a cell contributes to the text.  Only harmless formatting is tidied:
// spaces at the ends, spaces around a fraction bar ("3 / 4" is 3/4) and a
// typographic minus.  A cell with anything that would split it into several
// entries (a space, a comma, a semicolon, a bar, a bracket) is never turned
// into another number ("1 2" is not 12, "1,5" is not 15): it is marked in
// the grid and written "#", which the engine reports as an entry that is
// not one number.  An empty cell is written "?", an entry still to fill in.
const tidy = (s) => String(s || "").trim().replace(/[−–]/g, "-").replace(/\s*\/\s*/g, "/");
const SPLITS = /[\s,;|[\]()]/;
export function cellText(s) {
    const t = tidy(s);
    if (!t) return "";
    return SPLITS.test(t) ? "#" : t;
}
// Why a cell cannot be read, or "" if it can.
export function cellProblem(s, parse) {
    const t = tidy(s);
    if (!t) return "";
    if (SPLITS.test(t)) return `“${t}” is not one number: one entry per cell${/^\d+,\d+$/.test(t) ? " (for a decimal, use a point: " + t.replace(",", ".") + ")" : ""}`;
    try { parse(t); return ""; } catch (error) { return `“${t}” is not a number (type fractions as 3/4)`; }
}

// options:
//   steps     several matrices (a row reduction), written "A -> B -> C"
//   bar       start as an augmented matrix
//   rows, cols  the starting size (when the field is empty)
//   max       the largest number of rows and of columns (default 6)
//   allowBar  false where an augmented matrix makes no sense
//   follow    another matrix field: while this grid is empty, it takes
//             that matrix's size (a matrix and its reduced form)
export function matrixEditor(app, input, opts = {}) {
    const { el, E, settings } = app;
    const max = opts.max || MAX;
    const allowBar = opts.allowBar !== false;
    const uid = `${input.id}-editor`;
    const toggle = el("button", { type: "button", class: "tiny editor-toggle", "aria-expanded": "false", "aria-controls": uid }, "Use the matrix editor");
    const panel = el("div", { id: uid, class: "matrix-editor", hidden: true });
    const wrap = el("div", { class: "editor-wrap" }, toggle, panel);
    let state = null;          // { rows, cols, bar, mats: [ [ [cell text] ] ] }
    let writes = true;         // false while unreadable text is kept

    const label = (k) => (opts.steps ? (k === 0 ? "Start" : `Step ${k}`) : "Matrix");
    const blank = (r, c) => Array.from({ length: r }, () => Array(c).fill(""));
    const fresh = () => {
        const bar = allowBar && !!opts.bar;
        const rows = Math.min(max, opts.rows || 2), cols = Math.min(max, opts.cols || (bar ? 3 : 2));
        return { rows, cols, bar: bar && cols > 1, mats: [blank(rows, cols)] };
    };
    // The field's text in the grid, or null if it cannot be shown there.
    const fromText = (text) => {
        if (!String(text || "").trim()) return null;
        try {
            const list = opts.steps ? E.parseSteps(text) : [E.parseMatrix(text)];
            const [rows, cols] = E.shape(list[0]);
            if (rows > max || cols > max) return null;
            const bar = list[0].bar;
            if (list.some((m) => E.shape(m)[0] !== rows || E.shape(m)[1] !== cols || m.bar !== bar)) return null;
            if (bar >= 0 && (bar !== cols - 1 || !allowBar)) return null;
            return { rows, cols, bar: bar >= 0, mats: list.map((m) => m.map((row) => row.map(String))) };
        } catch (error) {
            return null;
        }
    };

    // ------------------------------------------------------------ writing
    const status = el("p", { class: "editor-status", id: `${uid}-status` });
    const textOf = () => {
        if (state.mats.every((m) => m.every((row) => row.every((c) => !tidy(c))))) return "";
        const one = (m) => "[" + m.map((row) => row.map((c, j) => (state.bar && j === state.cols - 1 ? "| " : "") + (cellText(c) || "?")).join(" ")).join("; ") + "]";
        return state.mats.map(one).join(" ->\n");
    };
    const check = () => {
        let empty = 0, firstBad = null;
        panel.querySelectorAll("input.cell").forEach((cell) => {
            const problem = cellProblem(cell.value, (t) => E.Q.parse(t));
            if (!tidy(cell.value)) empty++;
            if (problem && !firstBad) firstBad = `${cell.getAttribute("aria-label")}: ${problem}.`;
            cell.setAttribute("aria-invalid", String(!!problem));
            if (problem) cell.setAttribute("aria-describedby", status.id); else cell.removeAttribute("aria-describedby");
        });
        const total = panel.querySelectorAll("input.cell").length;
        status.textContent = firstBad || (empty === total ? "Type the entries: Enter and the arrow keys move from one to the next."
            : empty ? `${empty} ${empty === 1 ? "entry is" : "entries are"} still empty (shown as ? in the box above).` : "Every entry is filled in.");
    };
    const write = () => {
        check();
        if (!writes) return;
        input.value = textOf();
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };

    // --------------------------------------------------------- the grids
    const sizeRow = el("div", { class: "editor-size" });
    const rowsSel = el("select", { id: `${uid}-rows` }, ...Array.from({ length: max }, (_, k) => el("option", { value: String(k + 1) }, String(k + 1))));
    const colsSel = el("select", { id: `${uid}-cols` }, ...Array.from({ length: max }, (_, k) => el("option", { value: String(k + 1) }, String(k + 1))));
    const barBox = el("input", { type: "checkbox", id: `${uid}-bar` });
    sizeRow.append(el("label", { for: rowsSel.id }, "Rows "), rowsSel, el("label", { for: colsSel.id }, " Columns "), colsSel);
    if (allowBar) sizeRow.append(el("label", { class: "toggle" }, barBox, " Augmented: a bar before the last column"));
    const mats = el("div", { class: "editor-mats" });
    const copyLast = el("button", { type: "button", class: "small" }, "Copy the last matrix as the next step");
    const note = el("p", { class: "help" }, opts.steps
        ? "Each step starts as a copy of the one before: change only the rows your operation changes."
        : "The editor fills in the box above for you; that text is what gets checked.");
    panel.append(sizeRow, mats, ...(opts.steps ? [el("div", { class: "actions" }, copyLast)] : []), status, note);

    const cells = () => [...mats.querySelectorAll("input.cell")];
    const draw = (focus) => {
        mats.textContent = "";
        rowsSel.value = String(state.rows);
        colsSel.value = String(state.cols);
        barBox.checked = state.bar;
        barBox.disabled = state.cols < 2;
        state.mats.forEach((m, k) => {
            const grid = el("div", { class: "matrix-grid", style: `grid-template-columns: repeat(${state.cols}, minmax(3.2em, 1fr))` });
            m.forEach((row, i) => row.forEach((value, j) => {
                const after = state.bar && j === state.cols - 1;
                const cell = el("input", {
                    type: "text", class: "cell", value, autocomplete: "off", autocapitalize: "off",
                    spellcheck: "false", enterkeyhint: "next", "data-k": String(k), "data-i": String(i), "data-j": String(j),
                    "aria-label": `${label(k)}, row ${i + 1}, column ${j + 1}${after ? " (after the bar)" : ""}`,
                });
                cell.value = value;
                cell.addEventListener("input", () => {
                    state.mats[k][i][j] = cell.value;
                    writes = true;
                    write();
                });
                cell.addEventListener("keydown", (event) => move(event, cell));
                grid.append(el("span", { class: `cell-wrap${after ? " after-bar" : ""}` }, cell));
            }));
            const group = el("div", { class: "editor-mat", role: "group", "aria-label": label(k) });
            if (opts.steps) {
                const head = el("p", { class: "editor-mat-title" }, label(k));
                if (k > 0) {
                    const rm = el("button", { type: "button", class: "tiny", "aria-label": `Remove ${label(k).toLowerCase()}` }, "Remove");
                    rm.addEventListener("click", () => {
                        state.mats.splice(k, 1);
                        draw();
                        write();
                        const target = mats.querySelector(`input.cell[data-k="${k - 1}"]`);
                        if (target) target.focus();
                        app.say(`${label(k)} removed.`);
                    });
                    head.append(" ", rm);
                }
                group.append(head);
            }
            group.append(grid);
            mats.append(group);
        });
        check();
        if (focus) {
            const target = mats.querySelector(`input.cell[data-k="${focus}"]`);
            if (target) target.focus();
        }
    };

    // Arrow keys and Enter move between cells (across the steps too).
    const move = (event, cell) => {
        const all = cells();
        const at = all.indexOf(cell);
        const k = Number(cell.dataset.k), i = Number(cell.dataset.i), j = Number(cell.dataset.j);
        const find = (kk, ii, jj) => mats.querySelector(`input.cell[data-k="${kk}"][data-i="${ii}"][data-j="${jj}"]`);
        let to = null;
        const start = cell.selectionStart === 0 && cell.selectionEnd === 0;
        const end = cell.selectionStart === cell.value.length && cell.selectionEnd === cell.value.length;
        if (event.key === "ArrowUp") to = i > 0 ? find(k, i - 1, j) : find(k - 1, state.rows - 1, j);
        else if (event.key === "ArrowDown") to = i < state.rows - 1 ? find(k, i + 1, j) : find(k + 1, 0, j);
        else if (event.key === "ArrowLeft" && start) to = all[at - 1];
        else if (event.key === "ArrowRight" && end) to = all[at + 1];
        else if (event.key === "Enter") { event.preventDefault(); to = all[at + 1]; }
        else return;
        if (to) {
            event.preventDefault();
            to.focus();
            to.select();
        }
    };

    const resize = () => {
        const r = Number(rowsSel.value), c = Number(colsSel.value);
        state.mats = state.mats.map((m) => Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (m[i] && m[i][j] !== undefined ? m[i][j] : ""))));
        state.rows = r;
        state.cols = c;
        if (c < 2) state.bar = false;
        writes = true;
        draw();
        write();
    };
    rowsSel.addEventListener("change", resize);
    colsSel.addEventListener("change", resize);
    barBox.addEventListener("change", () => {
        state.bar = barBox.checked && state.cols > 1;
        writes = true;
        draw();
        write();
        app.say(state.bar ? "The last column is now after the bar." : "No bar.");
    });
    copyLast.addEventListener("click", () => {
        state.mats.push(state.mats[state.mats.length - 1].map((row) => row.slice()));
        writes = true;
        draw(String(state.mats.length - 1));
        write();
        app.say(`${label(state.mats.length - 1)} added, a copy of the one before. Change the rows your operation changes.`);
    });

    // A grid that is still empty takes the size of the matrix it follows.
    if (opts.follow) {
        opts.follow.addEventListener("input", () => {
            if (!state || !state.mats.every((m) => m.every((row) => row.every((c) => !tidy(c))))) return;
            const other = (() => { try { return E.parseMatrix(opts.follow.value); } catch (error) { return null; } })();
            if (!other) return;
            const [r, c] = E.shape(other);
            if (r > max || c > max || (r === state.rows && c === state.cols && (other.bar >= 0) === state.bar)) return;
            state = { rows: r, cols: c, bar: allowBar && other.bar === c - 1, mats: state.mats.map(() => blank(r, c)) };
            if (!panel.hidden) draw();
        });
    }

    // ------------------------------------------------------ open, close
    const open = (focus) => {
        const loaded = fromText(input.value);
        const unreadable = !loaded && String(input.value || "").trim();
        state = loaded || state || fresh();
        if (!loaded && !unreadable && opts.follow) {
            try {
                const other = E.parseMatrix(opts.follow.value);
                const [r, c] = E.shape(other);
                if (r <= max && c <= max) state = { rows: r, cols: c, bar: allowBar && other.bar === c - 1, mats: [blank(r, c)] };
            } catch (error) { /* nothing to follow yet */ }
        }
        writes = !unreadable;
        panel.hidden = false;
        toggle.setAttribute("aria-expanded", "true");
        toggle.textContent = "Type it instead";
        input.readOnly = true;
        input.classList.add("filled-by-editor");
        draw();
        if (unreadable) status.textContent = "The text in the box could not be put into the grid, so the grid starts empty; the text stays until you type an entry.";
        if (focus) {
            const first = cells()[0];
            if (first) first.focus();
        }
    };
    const close = () => {
        panel.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Use the matrix editor";
        input.readOnly = false;
        input.classList.remove("filled-by-editor");
    };
    toggle.addEventListener("click", () => {
        if (panel.hidden) {
            open(true);
            settings.set("editor", true);
            app.say("Matrix editor open. Arrow keys and Enter move between entries.");
        } else {
            close();
            settings.set("editor", false);
            input.focus();
            app.say("You can type the matrix as text again.");
        }
    });
    if (settings.load().editor) open(false);
    return wrap;
}
