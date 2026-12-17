/* Render math in MathJax-Pagella so equations match the TeX Gyre Pagella
   body text set in custom.css.

   PreTeXt builds its MathJax configuration in mathjax_startup.js and assigns
   it to window.MathJax; it offers no hook for the font. This script is a
   parser-blocking <script> at the end of <body>, so it runs before that
   deferred module executes: we intercept the assignment, add the font, and
   then step out of the way so MathJax can replace the config object with its
   own API as usual. MathJax resolves 'mathjax-pagella' to
   @mathjax/mathjax-pagella-font on the same CDN it is loaded from. */
(function () {
    function withPagella(config) {
        if (config && typeof config === "object") {
            config.output = Object.assign({}, config.output, { font: "mathjax-pagella" });
            closeVectorGap(config);
        }
        return config;
    }

    // Since version 4.1 of the Pagella formula font, the arrow of \vec is measured in
    // a way that leaves a gap in front of the letter under it. Once MathJax is ready,
    // give the arrow the measure it had before: it stays where it is over the letter,
    // and the gap closes.
    function closeVectorGap(config) {
        var startup = config.startup = Object.assign({}, config.startup);
        var ready = startup.ready;
        startup.ready = function () {
            if (ready) {
                ready.apply(this, arguments);
            } else {
                window.MathJax.startup.defaultReady();
            }
            try {
                var arrow = window.MathJax.startup.document.outputJax.font.getChar("normal", 0x20D7);
                var options = arrow && arrow[3];
                if (options && options.sk && options.dx && !arrow[2]) {
                    options.dx -= options.sk;
                    options.sk = 0;
                }
            } catch (error) {
                // Leave the font as it is.
            }
        };
    }

    if (window.MathJax) {
        // Load order changed under us; the config is already there to patch.
        withPagella(window.MathJax);
        return;
    }

    Object.defineProperty(window, "MathJax", {
        configurable: true,
        get: function () {
            return undefined;
        },
        set: function (config) {
            Object.defineProperty(window, "MathJax", {
                value: withPagella(config),
                writable: true,
                configurable: true,
                enumerable: true,
            });
        },
    });
})();

/* Open and fit the proof puzzles (inverse, IMT, column space, null space, orthogonal
   complements, rank of the transpose, orthonormal columns) before Runestone measures
   them. A page can hold more than one group. */
(function () {
    var groups = "#imt-parsons-proofs, #inverse-parsons-proofs, #column-space-parsons-proofs, " +
        "#null-space-parsons-proofs, #complement-parsons-proofs, " +
        "#rank-transpose-parsons-proofs, #orthonormal-columns-parsons-proofs";
    document.querySelectorAll(groups).forEach(fitGroup);

    function fitGroup(pair) {
        var exercises = pair.querySelectorAll("details.exercise");
        exercises.forEach(function (exercise) {
            exercise.open = true;
        });

        // Runestone reserves a full problem's height in both columns. Fit the
        // positioned cards instead, without changing its sorter or grader.
        var frame = null;
        var dragSizes = new WeakMap();
        var options = { subtree: true, childList: true, attributes: true,
            attributeFilter: ["style", "class", "tabindex"] };
        var observer = new MutationObserver(schedule);

        function occupiedHeight(area, moving) {
            var top = area.getBoundingClientRect().top;
            var bottom = 0;
            Array.from(area.children).forEach(function (card) {
                if (card.classList.contains("block") && (!moving || card !== moving.view)) {
                    bottom = Math.max(bottom, card.getBoundingClientRect().bottom - top);
                }
            });
            return Math.max(64, Math.ceil(bottom + 12));
        }
        function fit() {
            frame = null;
            observer.disconnect();
            exercises.forEach(function (exercise) {
                var problem = window.componentMap && window.componentMap["rs-" + exercise.id];
                if (!problem || !problem.blocks || !problem.blocks.length ||
                    !problem.blocks.every(function (block) { return !!block.hammer; })) return;
                var areas = [problem.sourceArea, problem.answerArea];
                if (!areas.every(function (area) { return area && area.isConnected; })) return;
                var heights = areas.map(function (area) { return occupiedHeight(area, problem.moving); });
                if (problem.moving) {
                    // Keep stable, generous drop targets while a pointer drag is
                    // active; compact each column independently after the drop.
                    var drag = dragSizes.get(problem);
                    if (!drag || drag.card !== problem.moving) {
                        drag = { card: problem.moving, height: Math.ceil(Math.max.apply(null, heights) +
                            problem.moving.view.getBoundingClientRect().height + 12) };
                        dragSizes.set(problem, drag);
                    }
                    heights = [drag.height, drag.height];
                } else {
                    dragSizes.delete(problem);
                }
                areas.forEach(function (area, index) {
                    var height = heights[index] + "px";
                    if (area.style.height !== height || area.style.getPropertyPriority("height") !== "important") {
                        area.style.setProperty("height", height, "important");
                    }
                    area.dataset.parsonsFittedHeight = String(heights[index]);
                    area.dataset.parsonsFitMode = problem.moving ? "drag" : "fit";
                });
            });
            observer.observe(pair, options);
        }
        function schedule() {
            if (frame === null) frame = requestAnimationFrame(fit);
        }
        observer.observe(pair, options);
        new ResizeObserver(schedule).observe(pair);
        window.addEventListener("resize", schedule);
        pair.addEventListener("pointerup", schedule, true);
        pair.addEventListener("pointercancel", schedule, true);
        document.fonts.ready.then(schedule);
        document.fonts.addEventListener("loadingdone", schedule);
        schedule();
    }
})();

/* Fit each same-origin challenge to its controls, feedback, and explanations. */
(function () {
    ["int-counterexample-diagonalization", "int-predict-transient-growth",
     "int-counterexample-orthonormal-columns"].forEach(function (id) {
        var frame = document.getElementById(id);
        if (!frame) return;
        var observer;
        function connect() {
            var doc = frame.contentDocument;
            if (!doc || !doc.body) return;
            if (observer) observer.disconnect();
            function fit() {
                var height = Math.ceil(doc.body.getBoundingClientRect().height);
                if (height > 0) frame.style.setProperty("--counterexample-height", (height + 2) + "px");
            }
            observer = new ResizeObserver(fit);
            observer.observe(doc.body);
            doc.fonts.ready.then(fit);
            fit();
        }
        frame.addEventListener("load", connect);
        if (frame.contentDocument && frame.contentDocument.readyState === "complete") connect();
    });
})();

/* ------------------------------------------------------------------ *
 * Floating Socratic AI tutor for problems pages.                       *
 *                                                                      *
 * On any page of the Problems chapter (URL starts with "sec-problems") *
 * this adds a chat bubble fixed to the lower-right corner. Opening it  *
 * loads external/gemini-tutor.html in a panel that stays in place as   *
 * the student scrolls. The page's exercise STATEMENTS (never the       *
 * solutions) are harvested before MathJax typesets them — so the raw   *
 * \( ... \) LaTeX is intact — and handed to the tutor via postMessage  *
 * so it knows every problem on the page.                               *
 * ------------------------------------------------------------------ */
(function () {
    var page = window.location.pathname.split("/").pop() || "";
    if (page.indexOf("sec-problems") !== 0) return;
    var articles = document.querySelectorAll("article.exercise");
    if (!articles.length) return;

    // Harvest statements now, while the DOM still holds raw LaTeX.
    function clean(el) {
        var c = el.cloneNode(true);
        c.querySelectorAll(
            ".solution, .hint, .answer, .autopermalink, .knowl-output, iframe"
        ).forEach(function (n) { n.remove(); });
        return c.textContent.replace(/\s+/g, " ").trim();
    }
    var exercises = [];
    articles.forEach(function (a) {
        var heading = a.querySelector(".heading");
        var label = heading ? clean(heading).replace(/\s*\.$/, "") : "Problem";
        var body = a.cloneNode(true);
        var h = body.querySelector(".heading");
        if (h) h.remove();
        exercises.push({ label: label, text: clean(body) });
    });
    var sectionHeading = document.querySelector("section .heading .title");
    var context = {
        type: "math53-exercises",
        section: sectionHeading ? sectionHeading.textContent.trim() : document.title,
        exercises: exercises,
    };

    // Build the bubble + panel.
    var fab = document.createElement("button");
    fab.id = "m53-tutor-fab";
    fab.type = "button";
    fab.setAttribute("aria-label", "Open the AI tutor");
    fab.innerHTML = "&#127891; Tutor";

    var panel = document.createElement("div");
    panel.id = "m53-tutor-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Socratic AI tutor");
    panel.innerHTML =
        '<div id="m53-tutor-bar">' +
        '<span>Socratic tutor &mdash; hints, never answers</span>' +
        '<button type="button" id="m53-tutor-min" aria-label="Minimize">&#8211;</button>' +
        "</div>";
    var frame = null;

    function openPanel() {
        if (!frame) {
            frame = document.createElement("iframe");
            frame.id = "m53-tutor-frame";
            frame.src = "external/gemini-tutor.html";
            frame.addEventListener("load", function () {
                frame.contentWindow.postMessage(context, "*");
            });
            panel.appendChild(frame);
        }
        panel.classList.add("m53-open");
        fab.style.display = "none";
        try { localStorage.setItem("math53-tutor-open", "1"); } catch (e) {}
    }
    function closePanel() {
        panel.classList.remove("m53-open");
        fab.style.display = "";
        try { localStorage.setItem("math53-tutor-open", "0"); } catch (e) {}
    }

    fab.addEventListener("click", openPanel);
    panel.querySelector("#m53-tutor-min").addEventListener("click", closePanel);

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var wasOpen = false;
    try { wasOpen = localStorage.getItem("math53-tutor-open") === "1"; } catch (e) {}
    if (wasOpen) openPanel();

    // First visit only: pulse the button twice so new students notice it,
    // then never again on this browser.
    try {
        if (!wasOpen && !localStorage.getItem("math53-tutor-seen")) {
            localStorage.setItem("math53-tutor-seen", "1");
            setTimeout(function () {
                fab.classList.add("m53-pulse");
                fab.addEventListener("animationend", function () {
                    fab.classList.remove("m53-pulse");
                }, { once: true });
            }, 900);
        }
    } catch (e) {}
})();

/* Checkpoint blanks: say the math in each blank's accessible name.

   Runestone names a blank after the sentence around it ("Blank 1 of 2. The
   determinant of ... is blank 1."), but it reads that sentence from the page
   and skips typeset formulas, so the 2A in "the determinant of 2A" is lost.
   MathJax attaches a spoken form to every formula it typesets; this puts that
   spoken form back into the name. It changes nothing until every formula in
   the sentence has one, and it leaves Runestone's grading alone. */
(function () {
    var checkpoints = document.querySelectorAll('.exercise[id^="ck-"]');
    if (!checkpoints.length || !window.MutationObserver) return;
    var frame = null;

    function spoken(node, blanks, words) {
        if (node.nodeType === Node.TEXT_NODE) {
            if (node.nodeValue.indexOf("\\(") !== -1) return false;   // not typeset yet
            words.push(node.nodeValue);
            return true;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return true;
        var tag = node.tagName.toLowerCase();
        if (tag === "mjx-container") {
            var speech = node.getAttribute("data-semantic-speech-none");
            if (!speech) return false;                               // no spoken form yet
            words.push(" " + speech + " ");
            return true;
        }
        if (node.getAttribute("aria-hidden") === "true" || tag === "script" || tag === "style") {
            return true;
        }
        var index = blanks.indexOf(node);
        if (index !== -1) {
            words.push(" blank " + (index + 1) + " ");
            return true;
        }
        return Array.prototype.every.call(node.childNodes, function (child) {
            return spoken(child, blanks, words);
        });
    }

    function name() {
        frame = null;
        checkpoints.forEach(function (checkpoint) {
            checkpoint.querySelectorAll('.runestone > [role="group"]').forEach(function (group) {
                var blanks = Array.prototype.slice.call(
                    group.querySelectorAll('.exercise-statement input[type="number"]'));
                blanks.forEach(function (blank, index) {
                    var sentence = blank.closest(".para") || blank.parentNode;
                    var words = [];
                    if (!spoken(sentence, blanks, words)) return;
                    var text = words.join("").replace(/\s+/g, " ")
                        .replace(/\s+([,.;:!?)\]}])/g, "$1").trim();
                    var label = blanks.length === 1
                        ? "Fill in the blank. " + text
                        : "Blank " + (index + 1) + " of " + blanks.length + ". " + text;
                    if (blank.getAttribute("aria-label") !== label) {
                        blank.setAttribute("aria-label", label);
                    }
                });
            });
        });
    }

    var observer = new MutationObserver(function () {
        if (frame === null) frame = window.requestAnimationFrame(name);
    });
    checkpoints.forEach(function (checkpoint) {
        observer.observe(checkpoint, { subtree: true, childList: true, attributes: true,
            attributeFilter: ["aria-label", "data-semantic-speech-none"] });
    });
})();

/* Cross-references in the feedback of a self-checking problem.

   PreTeXt gives every cross-reference its in-place preview once, when the
   page loads. Runestone writes its feedback later, so a cross-reference there
   had no preview, and a click left the page. This opens the same preview under
   the feedback. A second click closes it, and checking an answer again removes
   it. Cross-references that PreTeXt has set up itself (they carry
   data-knowl-uid) are left alone, and so is a click that asks for a new tab. */
(function () {
    var previews = new WeakMap();   // link -> its preview

    function label(link, isOpen) {
        var name = link.getAttribute("data-base-title");
        if (!name) {
            name = link.getAttribute("title") || link.textContent;
            link.setAttribute("data-base-title", name);
        }
        var verb = link.getAttribute(isOpen ? "data-close-label" : "data-reveal-label") ||
            (isOpen ? "Close" : "Reveal");
        link.setAttribute("title", verb + " " + name);
        link.setAttribute("aria-label", verb + " " + name);
        link.setAttribute("aria-expanded", String(isOpen));
        link.classList.toggle("active", isOpen);
    }

    function show(link, preview, isOpen) {
        preview.style.display = isOpen ? "" : "none";
        label(link, isOpen);
        if (isOpen) preview.scrollIntoView({ block: "nearest" });
    }

    function create(link) {
        var preview = document.createElement("div");
        preview.className = "knowl__content";
        preview.style.display = "none";

        // Outside the feedback box: that is a live region, so a screen reader
        // would read the whole preview aloud. (A link in a preview has no
        // feedback box around it; its preview goes after its paragraph.)
        var feedback = link.closest(".alert");
        (feedback || link.parentElement).after(preview);
        if (feedback) {
            var watcher = new MutationObserver(function () {
                if (link.isConnected) return;
                watcher.disconnect();
                preview.remove();
            });
            watcher.observe(feedback.parentElement, { childList: true, subtree: true });
        }

        fetch(link.getAttribute("data-knowl")).then(function (response) {
            if (!response.ok) throw new Error(String(response.status));
            return response.text();
        }).then(function (text) {
            var body = new DOMParser().parseFromString(text, "text/html").body;
            while (body.firstChild) preview.appendChild(body.firstChild);
            show(link, preview, true);
            return window.MathJax.typesetPromise([preview]);
        }).then(function () {
            preview.scrollIntoView({ block: "nearest" });
        }).catch(function () {
            if (!preview.firstChild) window.location.href = link.href;
        });
        return preview;
    }

    document.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || document.readyState !== "complete") return;
        var link = event.target.closest("a[data-knowl]");
        if (!link || link.hasAttribute("data-knowl-uid")) return;
        event.preventDefault();
        var preview = previews.get(link);
        if (!preview || !preview.isConnected) {
            previews.set(link, create(link));
        } else {
            show(link, preview, preview.style.display === "none");
        }
    });
})();

/* ------------------------------------------------------------------ *
 * "Book PDF" button in the navigation bar, and on a section's pages a  *
 * "Section PDF" button before it.                                      *
 *                                                                      *
 * Added December 2026, copied from the MATH 13 Winter 2027 notes so    *
 * that the books offer their PDFs the same way.  scripts/build-site.sh *
 * puts the book's PDF, and one PDF per section, beside the HTML pages  *
 * of the student notes (site root) and of the complete book (full/),   *
 * and writes pdfs.json there:                                          *
 *                                                                      *
 *   { "book": {"pdf", "title", "pages"},                               *
 *     "sections": { page name: {"pdf", "number", "title", "pages"} } } *
 *                                                                      *
 * Every chunked page of a book sits at the root of its folder, so the  *
 * relative addresses resolve from all of them.  The handouts and the   *
 * projects have no pdfs.json, so they get no buttons; nor does a page  *
 * opened straight off disk, where fetch() cannot read files.  The      *
 * icon is inline SVG, not a Material Symbols codepoint, so it cannot   *
 * come out as tofu if the icon font is unavailable.                    *
 * ------------------------------------------------------------------ */
(function () {
    var LIST = "pdfs.json";
    var ICON =
        '<svg viewBox="0 0 24 24" width="18" height="18" focusable="false" ' +
        'aria-hidden="true"><path fill="currentColor" d="M6 2h7l5 5v13a2 2 0 0 ' +
        '1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm6.5 1.5V8H17l-4.5-4.5zM12 10.5' +
        'a.75.75 0 0 0-.75.75v3.19l-1.22-1.22a.75.75 0 1 0-1.06 1.06l2.5 2.5a' +
        '.75.75 0 0 0 1.06 0l2.5-2.5a.75.75 0 1 0-1.06-1.06l-1.22 1.22v-3.19' +
        'a.75.75 0 0 0-.75-.75z"/></svg>';

    function pages(n) {
        return n + (n === 1 ? " page" : " pages");
    }

    function button(className, href, title, label, shortLabel) {
        var a = document.createElement("a");
        a.className = className + " button";
        a.href = href;
        a.title = title;
        // A new tab, so a reader midway through a section does not lose
        // their place to the browser's PDF viewer.
        a.target = "_blank";
        a.rel = "noopener";

        var icon = document.createElement("span");
        icon.className = "icon";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = ICON;
        a.appendChild(icon);

        var name = document.createElement("span");
        name.className = "name";
        name.textContent = label;
        a.appendChild(name);

        if (shortLabel) {
            var short = document.createElement("span");
            short.className = "short";
            short.setAttribute("aria-hidden", "true");
            short.textContent = shortLabel;
            a.appendChild(short);
        }
        return a;
    }

    // Just before the Prev/Up/Next group, which is pinned to the right.
    function insert(contents, a) {
        var tree = contents.querySelector(".treebuttons");
        if (tree) {
            contents.insertBefore(a, tree);
        } else {
            contents.appendChild(a);
        }
    }

    function addButtons(list) {
        var contents = document.querySelector("#ptx-navbar .ptx-navbar-contents");
        if (!contents || contents.querySelector(".pdf-button")) return;

        var page = window.location.pathname.split("/").pop() || "index.html";
        try {
            page = decodeURIComponent(page);
        } catch (e) {
            /* leave it as it is */
        }
        var section = list.sections && list.sections[page];
        if (section) {
            insert(contents, button(
                "pdf-button section-pdf-button", section.pdf,
                "Download Section " + section.number + ", " + section.title +
                    ", as a PDF (" + pages(section.pages) + "), to print or annotate",
                "Section PDF", section.number));
        }
        var book = list.book;
        if (book && book.pdf) {
            insert(contents, button(
                "pdf-button", book.pdf,
                "Download " + (book.title || "the whole book") + " as a PDF" +
                    (book.pages ? " (" + pages(book.pages) + ")" : "") +
                    ", to print or annotate. Updated whenever the notes are.",
                "Book PDF"));
        }
    }

    function start() {
        if (window.location.protocol === "file:" || typeof fetch !== "function") return;
        fetch(LIST, { cache: "no-cache" })
            .then(function (r) {
                return r.ok ? r.json() : null;
            })
            .then(function (list) {
                if (list) addButtons(list);
            })
            .catch(function () {
                /* no PDFs built here: leave the navbar as it was */
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();

/* Row reduction pop-up: press R on any page of the notes.

   Opens external/demos/row-reduction-stepper.html?mode=custom, the stepper of
   Section 1.4 with only "Enter your own", in a panel that can be dragged by
   its bar and resized from its bottom-right corner. R (away from a text box) or Esc closes it again; the panel is only
   hidden, so the matrix and its steps stay until the page changes. A one-time
   hint tells students on computers about the key. */
(function () {
    if (window.top !== window.self) return;   // not inside the book's own iframes
    var SRC = "external/demos/row-reduction-stepper.html?mode=custom";
    var panel = null, frame = null, returnTo = null;

    function typing(target) {
        return !!(target && target.closest &&
            target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']"));
    }

    function build() {
        panel = document.createElement("div");
        panel.id = "m53-rr-panel";
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", "Row reduction, one step at a time");
        panel.innerHTML =
            '<div id="m53-rr-bar">' +
            '<span>Row reduction, one step at a time</span>' +
            '<button type="button" id="m53-rr-close" aria-label="Close (R or Esc)" title="Close (R or Esc)">&#215;</button>' +
            "</div>";
        frame = document.createElement("iframe");
        frame.id = "m53-rr-frame";
        frame.title = "Row reduction, one step at a time";
        frame.src = SRC;
        frame.addEventListener("load", focusFrame);
        panel.appendChild(frame);
        var grip = document.createElement("div");
        grip.id = "m53-rr-grip";
        grip.title = "Drag to resize";
        grip.setAttribute("aria-hidden", "true");
        panel.appendChild(grip);
        document.body.appendChild(panel);
        restoreSize();
        resize(grip);
        panel.querySelector("#m53-rr-close").addEventListener("click", close);
        drag(panel.querySelector("#m53-rr-bar"));
    }

    function focusFrame() {
        try {
            var doc = frame.contentDocument;
            var first = doc.querySelector("#custom-form:not([hidden]) input") ||
                doc.querySelector("#operation:not([hidden]) input[name=operation]:checked:not(:disabled)") ||
                doc.querySelector("#operation:not([hidden]) input:not(:disabled)");
            frame.contentWindow.focus();
            if (first) first.focus();
            if (!first || doc.activeElement !== first) frame.focus();
        } catch (e) { frame.focus(); }
    }

    function open() {
        returnTo = document.activeElement;
        var tip = document.getElementById("m53-rr-hint");
        if (tip) tip.remove();
        var reopened = !!panel;
        if (!reopened) build();
        panel.classList.add("m53-open");
        // Reopened: the stepper is already loaded, and now visible, so the keyboard goes back into it.
        if (reopened) focusFrame();
    }
    function close() {
        if (!panel || !panel.classList.contains("m53-open")) return;
        panel.classList.remove("m53-open");
        // Take the keyboard back from the hidden stepper, so that R opens it again.
        if (document.activeElement === frame) frame.blur();
        window.focus();
        if (returnTo && returnTo !== document.body && returnTo.focus && document.contains(returnTo)) returnTo.focus();
    }
    function isOpen() { return !!panel && panel.classList.contains("m53-open"); }

    // Resize from the bottom-right corner; the size is kept for the next page.
    var SIZE_KEY = "math53-rr-size";
    function restoreSize() {
        try {
            var size = JSON.parse(localStorage.getItem(SIZE_KEY) || "null");
            if (size && size.w && size.h) {
                panel.style.width = Math.min(size.w, window.innerWidth - 12) + "px";
                panel.style.height = Math.min(size.h, window.innerHeight - 12) + "px";
            }
        } catch (e) {}
    }
    function resize(grip) {
        grip.addEventListener("pointerdown", function (event) {
            if (event.button !== 0) return;
            event.preventDefault();
            var box = panel.getBoundingClientRect();
            // From here on the panel is placed by its top-left corner.
            panel.style.left = box.left + "px";
            panel.style.top = box.top + "px";
            panel.style.right = "auto";
            grip.setPointerCapture(event.pointerId);
            panel.classList.add("m53-dragging");
            function move(e) {
                var w = Math.max(320, Math.min(e.clientX - box.left, window.innerWidth - box.left - 4));
                var h = Math.max(260, Math.min(e.clientY - box.top, window.innerHeight - box.top - 4));
                panel.style.width = w + "px";
                panel.style.height = h + "px";
            }
            function up() {
                panel.classList.remove("m53-dragging");
                grip.removeEventListener("pointermove", move);
                grip.removeEventListener("pointerup", up);
                grip.removeEventListener("pointercancel", up);
                try {
                    localStorage.setItem(SIZE_KEY, JSON.stringify({ w: panel.offsetWidth, h: panel.offsetHeight }));
                } catch (e) {}
            }
            grip.addEventListener("pointermove", move);
            grip.addEventListener("pointerup", up);
            grip.addEventListener("pointercancel", up);
        });
    }

    // Drag the panel by its bar, kept inside the window.
    function drag(bar) {
        bar.addEventListener("pointerdown", function (event) {
            if (event.button !== 0 || event.target.closest("button")) return;
            var box = panel.getBoundingClientRect();
            var dx = event.clientX - box.left, dy = event.clientY - box.top;
            bar.setPointerCapture(event.pointerId);
            panel.classList.add("m53-dragging");
            function move(e) {
                var left = Math.min(Math.max(0, e.clientX - dx), Math.max(0, window.innerWidth - box.width));
                // The whole panel, its resize corner included, stays inside the window.
                var top = Math.min(Math.max(0, e.clientY - dy), Math.max(0, window.innerHeight - box.height));
                panel.style.left = left + "px";
                panel.style.top = top + "px";
                panel.style.right = "auto";
            }
            function up() {
                panel.classList.remove("m53-dragging");
                bar.removeEventListener("pointermove", move);
                bar.removeEventListener("pointerup", up);
                bar.removeEventListener("pointercancel", up);
            }
            bar.addEventListener("pointermove", move);
            bar.addEventListener("pointerup", up);
            bar.addEventListener("pointercancel", up);
        });
    }

    // Esc is read in the capture phase, before the book's Search dialog closes itself on it,
    // so that an open dialog is still seen: it closes first, and the stepper stays open.
    var dialogWasOpen = false;
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") dialogWasOpen = !!document.querySelector("dialog[open]");
    }, true);
    document.addEventListener("keydown", function (event) {
        if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
        if (event.key === "Escape") {
            if (isOpen() && !dialogWasOpen) close();
            return;
        }
        if (event.defaultPrevented) return;
        if ((event.key === "r" || event.key === "R") && !typing(event.target)) {
            // A dialog of the book (search, for instance) keeps its keys.
            if (document.querySelector("dialog[open]")) return;
            event.preventDefault();
            if (isOpen()) close(); else open();
        }
    });
    // The stepper asks to close when R or Esc is pressed inside it.
    window.addEventListener("message", function (event) {
        if (event.origin !== window.location.origin || !event.data) return;
        if (event.data.type === "math53-row-reduction-close") close();
        // R pressed inside the stepper figure of Section 1.4.
        if (event.data.type === "math53-row-reduction-open" && !isOpen() && !document.querySelector("dialog[open]")) open();
    });

    // One-time hint, only where there is a keyboard and a pointer.
    function hint() {
        try {
            if (localStorage.getItem("math53-rr-hint-seen")) return;
            if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
            localStorage.setItem("math53-rr-hint-seen", "1");
        } catch (e) { return; }
        var tip = document.createElement("div");
        tip.id = "m53-rr-hint";
        tip.setAttribute("role", "status");
        tip.innerHTML = "Tip: press <kbd>R</kbd> on any page to row reduce a matrix of your own.";
        document.body.appendChild(tip);
        setTimeout(function () { tip.classList.add("m53-show"); }, 1200);
        setTimeout(function () {
            tip.classList.remove("m53-show");
            setTimeout(function () { tip.remove(); }, 600);
        }, 9000);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hint);
    else hint();
})();
