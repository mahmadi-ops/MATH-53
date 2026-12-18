/* The learning companion's button, panel and selection actions on the
 * pages of the book.
 *
 * scripts/companion/build.py adds this script to every page of the complete
 * book (full/).  It puts a "Learning companion" button in the lower-right
 * corner.  The button opens a panel with the companion page
 * (companion/index.html) in it; the page is loaded the first time the panel
 * opens, and it is told which section is being read.
 *
 * On a window at least 900px wide the panel is a column at the right, from
 * top to bottom, and the book moves over and wraps again beside it: nothing
 * is covered.  Its left edge is a handle that changes its width (drag, or
 * the arrow keys; the width is remembered), and "Open in new tab" gives the
 * companion a tab of its own.  On a narrower window (a phone, a tablet held
 * upright) the panel is a sheet at the bottom: half the height, with the
 * book readable above it, or the full height.  When a result is opened the
 * sheet goes back to half height, so that the passage shows above it.  The
 * panel stays open from page to page.
 *
 * Selecting text in the book shows four actions (Explain this, Why is this
 * true?, Show geometrically, Find a related theorem) that ask the companion
 * about the selection.  The same requests for the whole section are in the
 * panel, for readers who do not select with a mouse.
 *
 * It also opens the folded block (an example, a proof, ...) that an address
 * such as sec-augmented-matrix.html#eg-row-operations points into, so that a
 * result opened from the companion shows at once, and it applies the
 * distraction-free reading chosen in the companion's settings.
 * See scripts/COMPANION.md.
 */
(function () {
    "use strict";
    var script = document.currentScript;
    if (!script || window.top !== window) return;   // not inside the companion's own frame
    var base = new URL(".", script.src);
    var OPEN = "m53-companion-open";
    var WIDTH = "m53-companion-width";    // the docked panel's width (localStorage)
    var SHEET = "m53-companion-sheet";    // "full" when the sheet has the full height (sessionStorage)
    var WIDE = 900;                       // from this window width on, the panel is docked beside the book
    var root = document.documentElement;
    var SETTINGS = "m53-companion-settings";
    // Filled in by build.py: the chapters the companion searches.
    var SCOPE = "Chapters 1–10";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var page = location.pathname.split("/").pop() || "";

    /* ---------------------------------------------- showing a target */

    function reveal(id, focus) {
        var target = id && document.getElementById(id);
        if (!target) return false;
        for (var p = target; p; p = p.parentElement) {
            if (p.tagName === "DETAILS" && !p.open) p.open = true;
        }
        target.classList.add("m53-companion-target");
        target.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
        if (focus) {
            var summary = target.tagName === "DETAILS" ? target.querySelector(":scope > summary") : null;
            var spot = summary || target;
            if (!summary && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            spot.focus({ preventScroll: true });
        }
        setTimeout(function () { target.classList.remove("m53-companion-target"); }, 2600);
        return true;
    }

    function revealHash(focus) {
        var id = decodeURIComponent((location.hash || "").slice(1));
        if (id) reveal(id, focus);
    }

    window.addEventListener("hashchange", function () { revealHash(true); });
    if (location.hash) {
        // After PreTeXt has set up its folded blocks.
        if (document.readyState === "complete") revealHash(true);
        else window.addEventListener("load", function () { setTimeout(function () { revealHash(true); }, 50); });
    }

    /* ---------------------------------------------- settings */

    function readSettings() {
        try { return JSON.parse(localStorage.getItem(SETTINGS) || "{}") || {}; } catch (e) { return {}; }
    }
    function writeSetting(key, value) {
        var s = readSettings();
        s[key] = value;
        try { localStorage.setItem(SETTINGS, JSON.stringify(s)); } catch (e) {}
    }

    /* ---------------------------------------------- styles */

    var style = document.createElement("style");
    style.textContent = [
        "#m53-companion-button{position:fixed;right:18px;bottom:18px;z-index:2990;display:inline-flex;align-items:center;gap:8px;",
        "min-height:46px;padding:0 18px;border:2px solid #fff;border-radius:999px;background:#4A5D23;color:#fff;",
        "font:600 15px/1 var(--font-body,Georgia,serif);box-shadow:0 4px 16px rgba(0,0,0,.35);cursor:pointer}",
        "#m53-companion-button:hover{background:#3A4A1C}",
        "#m53-companion-button:focus-visible{outline:3px solid #1a1a1a;outline-offset:3px}",
        "#m53-companion-button svg{flex:none}",
        "#m53-companion-button.m53-above-tutor{bottom:84px}",
        "#m53-companion-panel{position:fixed;z-index:3010;display:none;flex-direction:column;background:#fff}",
        "#m53-companion-panel.m53-open{display:flex}",
        // Wide: a column at the right; the book moves over and wraps again.
        "html.m53-wide #m53-companion-panel{top:0;right:0;bottom:0;width:var(--m53-w,460px);border-left:1px solid #c4cdb1;box-shadow:-4px 0 18px rgba(0,0,0,.18)}",
        "html.m53-docked body{margin-right:var(--m53-w,460px)}",
        "html.m53-docked .ptx-main{flex:1 1 0;min-width:0;width:auto;margin-left:auto;margin-right:auto;box-shadow:none}",
        "html.m53-docked .ptx-main>.ptx-content{padding-left:20px;padding-right:20px}",
        "html.m53-docked .ptx-page{max-width:100%;margin-left:0;margin-right:0}",
        "html.m53-docked .ptx-sidebar{margin-right:0}",
        // The book's top bar, with its Contents button over the contents list.
        "html.m53-docked .ptx-navbar .ptx-navbar-contents{margin-left:240px}",
        "html.m53-docked .ptx-navbar .toc-toggle{transform:translate(-240px);justify-content:center}",
        // Less than 920px left for the book: its contents list is folded away
        // (the book's Contents button shows it again), and its top bar is laid
        // out as the theme does on a small screen, but stays at the top.
        "html.m53-docked.m53-tight .ptx-sidebar:not(.visible){display:none}",
        "html.m53-docked.m53-tight .ptx-navbar .ptx-navbar-contents{margin-left:0;max-width:none}",
        "html.m53-docked.m53-tight .ptx-navbar .toc-toggle{transform:none;position:relative;flex:2 1 100px;width:auto}",
        "html.m53-docked.m53-tight .ptx-navbar .treebuttons{flex:3 1 150px}",
        "html.m53-docked.m53-tight .ptx-navbar .treebuttons>*{flex:1 1;min-width:35px}",
        // Less than 800px: the buttons of the top bar without their words
        // (the theme's and the book's own rules for a screen under 800px).
        "html.m53-docked.m53-slim .ptx-navbar :is(.toc-toggle,.previous-button,.up-button,.next-button) .name,html.m53-docked.m53-slim #ptx-navbar .pdf-button .name{display:none}",
        "html.m53-docked.m53-slim #ptx-navbar .pdf-button{margin:0 3px;padding:0 7px;gap:4px;flex-shrink:0;box-shadow:none}",
        "html.m53-docked.m53-slim #ptx-navbar .section-pdf-button{margin-right:0}",
        "html.m53-docked.m53-slim #ptx-navbar .section-pdf-button .short{display:inline;font-size:.85em}",
        "#m53-companion-resize{position:absolute;z-index:2;left:-7px;top:0;bottom:0;width:14px;display:flex;align-items:center;justify-content:center;cursor:col-resize;touch-action:none}",
        "#m53-companion-resize::after{content:'';width:6px;height:64px;border-radius:6px;background:#4A5D23;border:1px solid #fff}",
        "#m53-companion-resize:hover::after,html.m53-resizing #m53-companion-resize::after{background:#E1AD01}",
        "#m53-companion-resize:focus-visible{outline:3px solid #1a1a1a;outline-offset:-3px;border-radius:6px}",
        "html.m53-narrow #m53-companion-resize,html.m53-narrow #m53-companion-newtab,html.m53-wide #m53-companion-size{display:none}",
        "html.m53-resizing{cursor:col-resize;user-select:none;-webkit-user-select:none}",
        "html.m53-resizing #m53-companion-frame{pointer-events:none}",
        // Narrow: a sheet at the bottom, half the height or all of it.
        "html.m53-narrow #m53-companion-panel{left:0;right:0;bottom:0;height:55vh;height:55dvh;border-radius:14px 14px 0 0;box-shadow:0 -6px 22px rgba(0,0,0,.35);overflow:hidden}",
        "html.m53-narrow #m53-companion-panel.m53-full{top:0;height:auto;border-radius:0}",
        // A screen too low for half a sheet (a phone held sideways): always the full height.
        "@media (max-height:479px){html.m53-narrow #m53-companion-panel{top:0;height:auto;border-radius:0}html.m53-narrow #m53-companion-size{display:none}}",
        "html.m53-sheet body{padding-bottom:55vh}",
        "html.m53-narrow #m53-companion-bar{position:relative;padding-top:14px;touch-action:none}",
        "html.m53-narrow #m53-companion-bar::before{content:'';position:absolute;top:5px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:5px;background:rgba(255,255,255,.75)}",
        "html.m53-narrow #m53-companion-bar small{display:none}",
        "#m53-companion-bar{flex:none;display:flex;align-items:center;gap:8px;",
        "padding:6px 8px 6px 14px;background:#4A5D23;color:#fff;font:600 15px/1.2 var(--font-body,Georgia,serif)}",
        "#m53-companion-bar h2{font:inherit;margin:0 auto 0 0;color:#fff}",
        "#m53-companion-bar small{font-weight:400}",
        "#m53-companion-bar button{flex:none;height:40px;border:0;border-radius:6px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer}",
        "#m53-companion-bar button:hover{background:rgba(255,255,255,.3)}",
        "#m53-companion-bar button:focus-visible{outline:3px solid #fff;outline-offset:-3px}",
        "#m53-companion-close{width:40px;font:400 26px/1 sans-serif}",
        "#m53-companion-size,#m53-companion-newtab{padding:0 10px;font:600 13px/1 var(--font-body,Georgia,serif)}",
        "#m53-companion-frame{flex:1 1 auto;width:100%;border:0;background:#fff}",
        "html.dark-mode #m53-companion-panel,html.dark-mode #m53-companion-frame{background:#1e1e1e;border-color:#5a6447}",
        ".m53-companion-target{scroll-margin-top:72px}",
        "@keyframes m53-companion-flash{from{box-shadow:0 0 0 4px rgba(225,173,1,.9)}to{box-shadow:0 0 0 4px rgba(225,173,1,0)}}",
        ".m53-companion-target{animation:m53-companion-flash 2.4s ease-out}",
        "@media (prefers-reduced-motion:reduce){.m53-companion-target{animation:none;outline:3px solid #E1AD01}}",
        // The actions on a selection.
        "#m53-select-bar{position:fixed;z-index:3020;display:none;gap:4px;padding:4px;background:#2f3a17;border-radius:8px;",
        "box-shadow:0 4px 14px rgba(0,0,0,.35);font:600 13px/1.2 var(--font-body,Georgia,serif)}",
        "#m53-select-bar.m53-show{display:flex;flex-wrap:wrap;max-width:min(560px,calc(100vw - 16px))}",
        "#m53-select-bar button{min-height:34px;padding:0 10px;border:0;border-radius:6px;background:#4A5D23;color:#fff;font:inherit;cursor:pointer}",
        "#m53-select-bar button:hover{background:#5d7330}",
        "#m53-select-bar button:focus-visible{outline:3px solid #fff;outline-offset:-3px}",
        // Distraction-free reading.
        "html.m53-focus .ptx-masthead,html.m53-focus .ptx-sidebar,html.m53-focus .ptx-page-footer,html.m53-focus .ptx-content-footer{display:none!important}",
        "html.m53-focus .ptx-page{max-width:none!important}",
        "html.m53-focus .ptx-main{margin-left:auto!important;margin-right:auto!important}",
        "#m53-focus-exit{position:fixed;left:12px;bottom:18px;z-index:2990;min-height:40px;padding:0 14px;border:1px solid #4A5D23;",
        "border-radius:999px;background:#fff;color:#3A4A1C;font:600 14px/1 var(--font-body,Georgia,serif);cursor:pointer;display:none}",
        "html.m53-focus #m53-focus-exit{display:block}",
        "#m53-focus-exit:focus-visible{outline:3px solid #1a1a1a;outline-offset:3px}",
        "html.dark-mode #m53-focus-exit{background:#1e1e1e;color:#cfe0a6}",
        // Below 800px PreTeXt pins its navigation bar (36px) to the bottom.
        // (and the sheet stays above it, so that Prev, Next and Contents can be used).
        "@media (max-width:800px){#m53-companion-button{right:12px;bottom:50px}#m53-focus-exit{bottom:50px}",
        "html.m53-narrow #m53-companion-panel{bottom:36px}",
        "html.m53-sheet body.pretext,html.m53-sheet body{padding-bottom:calc(55vh + 36px)}}",
        "@media (max-width:600px){#m53-companion-button span{font-size:14px}}",
        "@media print{#m53-companion-button,#m53-companion-panel,#m53-select-bar,#m53-focus-exit{display:none!important}",
        "html.m53-docked body{margin-right:0!important}html.m53-sheet body{padding-bottom:0!important}}",
    ].join("");
    document.head.appendChild(style);

    /* ---------------------------------------------- button and panel */

    var button = document.createElement("button");
    button.type = "button";
    button.id = "m53-companion-button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "m53-companion-panel");
    button.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
        '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
        '<path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>' +
        "<span>Learning companion</span>";
    if (document.getElementById("m53-tutor-fab")) button.classList.add("m53-above-tutor");

    var panel = document.createElement("div");
    panel.id = "m53-companion-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "m53-companion-title");
    panel.innerHTML =
        '<div id="m53-companion-resize" role="separator" aria-orientation="vertical" tabindex="0" aria-controls="m53-companion-panel" ' +
        'aria-label="Width of the companion: left and right arrow keys change it" title="Drag to change the width"></div>' +
        '<div id="m53-companion-bar"><h2 id="m53-companion-title">Learning companion <small>· ' + SCOPE + " (prototype)</small></h2>" +
        '<button type="button" id="m53-companion-size"></button>' +
        '<button type="button" id="m53-companion-newtab">Open in new tab</button>' +
        '<button type="button" id="m53-companion-close" aria-label="Close the companion">&times;</button></div>';
    var frame = null, ready = false, queue = [];
    var grip = panel.querySelector("#m53-companion-resize");
    var sizeButton = panel.querySelector("#m53-companion-size");
    var barEl = panel.querySelector("#m53-companion-bar");

    /* ---------------------------------------------- where the panel sits */

    function isWide() { return window.innerWidth >= WIDE; }
    // The docked panel: at least 320px, and at least 420px left for the book.
    function limits() { return { min: 320, max: Math.max(320, Math.min(760, window.innerWidth - 420)) }; }
    function clampWidth(w) { var l = limits(); return Math.round(Math.max(l.min, Math.min(l.max, w))); }
    function storedWidth() {
        try { var w = Number(localStorage.getItem(WIDTH)); return w > 0 ? w : 0; } catch (e) { return 0; }
    }
    var width = 0;   // the width in use (0: the stored one, or 36% of the window, at most 460px)
    function panelWidth() { return clampWidth(width || storedWidth() || Math.min(460, window.innerWidth * 0.36)); }
    function isFull() { return panel.classList.contains("m53-full"); }

    // Applies the layout for the window as it is: docked beside the book
    // (wide) or a sheet at the bottom (narrow), and tells the book.
    function layout() {
        var wide = isWide(), open = panel.classList.contains("m53-open"), w = panelWidth(), l = limits();
        root.classList.toggle("m53-wide", wide);
        root.classList.toggle("m53-narrow", !wide);
        root.style.setProperty("--m53-w", w + "px");
        root.classList.toggle("m53-docked", wide && open);
        root.classList.toggle("m53-tight", wide && open && window.innerWidth - w < 920);
        root.classList.toggle("m53-slim", wide && open && window.innerWidth - w < 800);
        root.classList.toggle("m53-sheet", !wide && open && !isFull());
        grip.setAttribute("aria-valuemin", String(l.min));
        grip.setAttribute("aria-valuemax", String(l.max));
        grip.setAttribute("aria-valuenow", String(w));
        grip.setAttribute("aria-valuetext", w + " pixels wide");
        sizeButton.textContent = isFull() ? "Half height" : "Full height";
        sizeButton.setAttribute("aria-label", isFull() ? "Make the companion half the height of the screen" : "Make the companion the full height of the screen");
        // The book's Contents button says whether its list is showing.
        var toc = document.getElementById("ptx-sidebar"), tocButton = document.getElementById("ptx-toc-toggle");
        if (toc && tocButton) tocButton.setAttribute("aria-expanded", String(!(toc.classList.contains("hidden") || (!toc.classList.contains("visible") && toc.offsetParent === null))));
    }
    function setWidth(w, keep) {
        width = clampWidth(w);
        if (keep) { try { localStorage.setItem(WIDTH, String(width)); } catch (e) {} }
        layout();
    }
    function setSheet(full) {
        panel.classList.toggle("m53-full", !!full);
        try { sessionStorage.setItem(SHEET, full ? "full" : "half"); } catch (e) {}
        layout();
    }

    // The section's title as plain text (for the companion's context bar).
    function sectionTitle() {
        var h = document.querySelector(".ptx-content h1 .title, .ptx-content h1");
        if (!h) return document.title;
        var copy = h.cloneNode(true);
        Array.prototype.forEach.call(copy.querySelectorAll("mjx-assistive-mml, .MJX_Assistive_MathML"), function (n) { n.remove(); });
        return copy.textContent.replace(/\s+/g, " ").trim();
    }

    function post(message) {
        message.source = "m53-launcher";
        frame.contentWindow.postMessage(message, location.origin);
    }
    function send(message) {
        if (ready && frame) post(message);
        else queue.push(message);
    }

    function openPanel(focus) {
        if (!frame) {
            frame = document.createElement("iframe");
            frame.id = "m53-companion-frame";
            frame.title = "Learning companion";
            frame.src = new URL("index.html", base).href + "?page=" + encodeURIComponent(page);
            panel.appendChild(frame);
        }
        panel.classList.add("m53-open");
        button.hidden = true;
        button.setAttribute("aria-expanded", "true");
        try { sessionStorage.setItem(OPEN, "1"); } catch (e) {}
        layout();
        if (focus) {
            if (ready) frame.focus();
            // (not into a text box on a phone: that would raise the keyboard over the sheet)
            send({ action: "focus", keyboard: !(!isWide() && window.matchMedia && window.matchMedia("(pointer: coarse)").matches) });
        }
    }

    function closePanel(keepFocus) {
        panel.classList.remove("m53-open");
        button.hidden = false;
        button.setAttribute("aria-expanded", "false");
        if (!keepFocus) button.focus();
        try { sessionStorage.setItem(OPEN, "0"); } catch (e) {}
        layout();
    }

    button.addEventListener("click", function () { openPanel(true); });
    panel.querySelector("#m53-companion-close").addEventListener("click", function () { closePanel(); });
    panel.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        event.stopPropagation();   // an Escape for the panel is not one for the book
        closePanel();
    });

    // The width of the docked panel: drag its left edge, or use the arrow
    // keys on it (Left widens, Right narrows; Home and End for the widest
    // and the narrowest; a double click goes back to the usual width).
    grip.addEventListener("pointerdown", function (event) {
        if (event.button) return;
        event.preventDefault();
        try { grip.setPointerCapture(event.pointerId); } catch (e) {}
        root.classList.add("m53-resizing");
        function move(ev) { setWidth(window.innerWidth - ev.clientX, false); }
        function done() {
            grip.removeEventListener("pointermove", move);
            grip.removeEventListener("pointerup", done);
            grip.removeEventListener("pointercancel", done);
            root.classList.remove("m53-resizing");
            setWidth(panelWidth(), true);
        }
        grip.addEventListener("pointermove", move);
        grip.addEventListener("pointerup", done);
        grip.addEventListener("pointercancel", done);
    });
    grip.addEventListener("keydown", function (event) {
        var l = limits(), w = panelWidth();
        if (event.key === "ArrowLeft") w += 24;
        else if (event.key === "ArrowRight") w -= 24;
        else if (event.key === "Home") w = l.max;
        else if (event.key === "End") w = l.min;
        else return;
        event.preventDefault();
        event.stopPropagation();
        setWidth(w, true);
    });
    grip.addEventListener("dblclick", function () {
        width = 0;
        try { localStorage.removeItem(WIDTH); } catch (e) {}
        layout();
    });

    // The sheet: half or full height, by its button or by a swipe on its bar.
    sizeButton.addEventListener("click", function () { setSheet(!isFull()); });
    barEl.addEventListener("pointerdown", function (event) {
        if (isWide() || event.target.closest("button")) return;
        var y = event.clientY;
        function done(ev) {
            barEl.removeEventListener("pointerup", done);
            barEl.removeEventListener("pointercancel", done);
            if (ev.type !== "pointerup") return;
            if (ev.clientY - y < -40) setSheet(true);
            else if (ev.clientY - y > 40) setSheet(false);
        }
        try { barEl.setPointerCapture(event.pointerId); } catch (e) {}
        barEl.addEventListener("pointerup", done);
        barEl.addEventListener("pointercancel", done);
    });

    // A tab of its own for the companion.  This tab is given a name, so that
    // the results opened there are shown here, in the notes.
    panel.querySelector("#m53-companion-newtab").addEventListener("click", function () {
        window.name = "m53-notes";
        window.open(new URL("index.html", base).href + "?page=" + encodeURIComponent(page), "m53-companion");
    });
    window.addEventListener("resize", layout);

    window.addEventListener("message", function (event) {
        if (event.origin !== location.origin || !event.data || event.data.source !== "m53-companion") return;
        var d = event.data;
        if (d.action === "ready") {
            ready = true;
            post({ action: "context", page: page, title: sectionTitle() });
            var pending = queue;
            queue = [];
            if (pending.some(function (m) { return m.action === "focus" || m.action === "ask-about"; })) frame.focus();
            pending.forEach(post);
        } else if (d.action === "close") {
            closePanel();
        } else if (d.action === "typing") {
            // A text box of the companion was tapped on a touch screen: the
            // keyboard is about to take the lower part of the screen, so the
            // sheet takes the full height.
            if (!isWide() && !isFull() && window.matchMedia && window.matchMedia("(pointer: coarse)").matches) setSheet(true);
        } else if (d.action === "focus-mode") {
            setFocusMode(!!d.on);
        } else if (d.action === "open") {
            var target = String(d.page || "");
            var id = String(d.id || "");
            // A full-height sheet covers the notes: back to half height, so
            // that the passage shows above it.  (Docked, nothing is covered.)
            if (!isWide() && isFull()) setSheet(false);
            if (target === page) {
                if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
                reveal(id, true);
            } else if (/^[\w.-]+\.html$/.test(target)) {
                location.href = target + "#" + encodeURIComponent(id);
            }
        }
    });

    document.body.appendChild(button);
    document.body.appendChild(panel);
    try {
        if (sessionStorage.getItem(SHEET) === "full") panel.classList.add("m53-full");
    } catch (e) {}
    layout();
    try {
        if (sessionStorage.getItem(OPEN) === "1") openPanel(false);
    } catch (e) {}

    /* ---------------------------------------------- distraction-free reading */

    var exit = document.createElement("button");
    exit.type = "button";
    exit.id = "m53-focus-exit";
    exit.textContent = "Leave distraction-free reading";
    exit.addEventListener("click", function () {
        setFocusMode(false);
        if (ready) post({ action: "settings-changed" });
    });
    document.body.appendChild(exit);

    function setFocusMode(on) {
        document.documentElement.classList.toggle("m53-focus", on);
        writeSetting("focus", on);
    }
    if (readSettings().focus) setFocusMode(true);

    /* ---------------------------------------------- actions on a selection */

    var bar = document.createElement("div");
    bar.id = "m53-select-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "Ask the learning companion about the selected text");
    var ACTIONS = [["explain", "Explain this"], ["why", "Why is this true?"], ["geometric", "Show geometrically"], ["theorem", "Find a related theorem"]];
    var picked = null;
    ACTIONS.forEach(function (a) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = a[1];
        // Keep the selection when a button is pressed.
        b.addEventListener("mousedown", function (event) { event.preventDefault(); });
        b.addEventListener("click", function () {
            if (!picked) return;
            var message = { action: "ask-about", how: a[0], text: picked.text, blockId: picked.blockId };
            hideBar();
            // The question is asked: let the selection go, so that a new drag
            // (on the same text too) makes a new selection and brings the
            // actions back, rather than dragging the selected text away.
            try { window.getSelection().removeAllRanges(); } catch (e) {}
            picked = null;
            openPanel(false);
            if (ready) frame.focus();
            send(message);
        });
        bar.appendChild(b);
    });
    document.body.appendChild(bar);

    function hideBar() {
        bar.classList.remove("m53-show");
    }

    // The block of the notes a node is in: an example, a theorem, a figure,
    // or a paragraph.
    function blockOf(node) {
        var el = node && (node.nodeType === 1 ? node : node.parentElement);
        if (!el) return null;
        var block = el.closest("details[id], article[id], figure[id]") || el.closest(".para[id], p[id]");
        return block ? block.id : null;
    }

    // The TeX of the typeset formulas of the page, by their containers.
    // MathJax 4 sets no data-tex attribute; its list of math items keeps the
    // TeX of each formula and the element it was typeset into.
    function texByContainer() {
        var map = new Map();
        try {
            var doc = window.MathJax && window.MathJax.startup && window.MathJax.startup.document;
            if (doc && doc.math) for (var item of doc.math) if (item.typesetRoot) map.set(item.typesetRoot, item.math);
        } catch (e) {}
        return map;
    }

    // The text of a selection, with the TeX of any typeset math in it, in
    // \( \): what the search reads best, and what a student can read and
    // edit (the text of the assistive MathML put each arrow before its
    // letter, and the book's permalink icons came along).
    function selectedText(range) {
        var node = range.commonAncestorContainer;
        var root = node.nodeType === 1 ? node : node.parentElement;
        var originals = root ? Array.prototype.filter.call(root.querySelectorAll("mjx-container"), function (m) { return range.intersectsNode(m); }) : [];
        var tex = originals.length ? texByContainer() : new Map();
        var div = document.createElement("div");
        div.appendChild(range.cloneContents());
        Array.prototype.forEach.call(div.querySelectorAll(".autopermalink"), function (n) { n.remove(); });
        Array.prototype.forEach.call(div.querySelectorAll("mjx-container"), function (m, i) {
            var t = (originals[i] && tex.get(originals[i])) || m.getAttribute("data-tex");
            // The book puts a sentence's punctuation inside its last formula
            // (\\text{.}): it goes back outside, after the formula.
            var punct = "";
            if (t) t = t.replace(/\\text\{([.,;:!?])\}\s*$/, function (all, p) { punct = p; return ""; });
            m.replaceWith(document.createTextNode(t ? " \\(" + t.trim() + "\\)" + punct + " " : " " + (m.querySelector("mjx-assistive-mml") || m).textContent + " "));
        });
        return div.textContent.replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
    }

    var timer = null;
    document.addEventListener("selectionchange", function () {
        clearTimeout(timer);
        timer = setTimeout(update, 250);
    });
    function update() {
        var sel = window.getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) { hideBar(); picked = null; return; }
        var range = sel.getRangeAt(0);
        var node = range.commonAncestorContainer;
        var el = node.nodeType === 1 ? node : node.parentElement;
        if (!el || !el.closest(".ptx-content") || el.closest("#m53-companion-panel")) { hideBar(); return; }
        var text = selectedText(range) || sel.toString().replace(/\s+/g, " ").trim();
        if (text.length < 3) { hideBar(); return; }
        picked = { text: text.slice(0, 600), blockId: blockOf(range.startContainer) || blockOf(node) };
        var r = range.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) { hideBar(); return; }
        bar.classList.add("m53-show");
        var w = bar.offsetWidth, h = bar.offsetHeight;
        var top = r.top - h - 8;
        if (top < 8) top = r.bottom + 8;
        var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
        bar.style.top = top + "px";
        bar.style.left = left + "px";
    }
    // The page may scroll in an inner box rather than the window: listen to
    // every scroll (capture), and follow the selection.
    document.addEventListener("scroll", function () { if (picked) update(); }, { passive: true, capture: true });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") hideBar();
    });
})();
