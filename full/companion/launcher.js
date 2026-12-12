/* The learning companion's button, panel and selection actions on the
 * pages of the book.
 *
 * scripts/companion/build.py adds this script to every page of the complete
 * book (full/).  It puts a "Learning companion" button in the lower-right
 * corner.  The button opens a panel beside the text with the companion page
 * (companion/index.html) in it; the page is loaded the first time the panel
 * opens, and it is told which section is being read.  When a result is
 * opened and the panel would hide part of the text, the panel steps aside
 * (the button brings it back, results and all); on a screen wide enough for
 * both it stays open, from page to page.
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
    var SETTINGS = "m53-companion-settings";
    // Filled in by build.py: the chapters the companion searches.
    var SCOPE = "Chapters 1–3";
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
        "#m53-companion-panel{position:fixed;right:18px;bottom:18px;z-index:3010;display:none;flex-direction:column;",
        "width:460px;max-width:calc(100vw - 24px);height:min(820px,calc(100vh - 110px));min-height:min(440px,calc(100vh - 60px));background:#fff;",
        "border:1px solid #c4cdb1;border-radius:10px;box-shadow:0 8px 32px rgba(0,0,0,.35);overflow:hidden}",
        "#m53-companion-panel.m53-open{display:flex}",
        "#m53-companion-bar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;",
        "padding:6px 8px 6px 14px;background:#4A5D23;color:#fff;font:600 15px/1.2 var(--font-body,Georgia,serif)}",
        "#m53-companion-bar h2{font:inherit;margin:0}",
        "#m53-companion-bar small{font-weight:400;opacity:.9}",
        "#m53-companion-close{flex:none;width:40px;height:40px;border:0;border-radius:6px;background:rgba(255,255,255,.16);",
        "color:#fff;font:400 26px/1 sans-serif;cursor:pointer}",
        "#m53-companion-close:hover{background:rgba(255,255,255,.3)}",
        "#m53-companion-close:focus-visible{outline:3px solid #fff;outline-offset:-3px}",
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
        "@media (max-width:800px){#m53-companion-button{right:12px;bottom:50px}#m53-focus-exit{bottom:50px}",
        "#m53-companion-panel{bottom:44px;height:calc(100vh - 60px)}}",
        "@media (max-width:600px){#m53-companion-panel{left:6px;right:6px;width:auto;max-width:none}",
        "#m53-companion-button span{font-size:14px}}",
        "@media print{#m53-companion-button,#m53-companion-panel,#m53-select-bar,#m53-focus-exit{display:none!important}}",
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
        '<div id="m53-companion-bar"><h2 id="m53-companion-title">Learning companion <small>· ' + SCOPE + " (prototype)</small></h2>" +
        '<button type="button" id="m53-companion-close" aria-label="Close the companion">&times;</button></div>';
    var frame = null, ready = false, queue = [];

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
        if (focus) {
            if (ready) frame.focus();
            send({ action: "focus" });
        }
    }

    function closePanel(keepFocus) {
        panel.classList.remove("m53-open");
        button.hidden = false;
        button.setAttribute("aria-expanded", "false");
        if (!keepFocus) button.focus();
        try { sessionStorage.setItem(OPEN, "0"); } catch (e) {}
    }

    // Does the open panel hide part of the text column?  Then a result is
    // read with the panel tucked away (its results stay for the next open).
    function panelCoversText() {
        var content = document.querySelector(".ptx-main > .ptx-content") || document.querySelector("main");
        if (!content || !panel.classList.contains("m53-open")) return false;
        return panel.getBoundingClientRect().left < content.getBoundingClientRect().right - 24;
    }

    button.addEventListener("click", function () { openPanel(true); });
    panel.querySelector("#m53-companion-close").addEventListener("click", function () { closePanel(); });
    panel.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closePanel();
    });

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
        } else if (d.action === "focus-mode") {
            setFocusMode(!!d.on);
        } else if (d.action === "open") {
            var target = String(d.page || "");
            var id = String(d.id || "");
            if (panelCoversText()) closePanel(true);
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

    // The text of a selection, with the TeX of any typeset math in it.
    function selectedText(range) {
        var div = document.createElement("div");
        div.appendChild(range.cloneContents());
        Array.prototype.forEach.call(div.querySelectorAll("mjx-container"), function (m) {
            var tex = m.getAttribute("data-tex") || (m.querySelector("mjx-assistive-mml") || m).textContent;
            m.replaceWith(document.createTextNode(" " + tex + " "));
        });
        return div.textContent.replace(/\s+/g, " ").trim();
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
