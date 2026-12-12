/* The search companion's button and panel on the pages of the book.
 *
 * scripts/companion/build.py adds this script to every page of the complete
 * book (full/).  It puts a "Search the notes" button in the lower-right
 * corner.  The button opens a panel beside the text with the companion page
 * (companion/index.html) in it; the page is loaded the first time the panel
 * opens.  When a result is opened and the panel would hide part of the
 * text, the panel steps aside (the button brings it back, results and all);
 * on a screen wide enough for both it stays open, from page to page.
 *
 * It also opens the folded block (an example, a proof, ...) that an address
 * such as sec-augmented-matrix.html#eg-row-operations points into, so that a
 * result opened from the companion shows at once.  See scripts/COMPANION.md.
 */
(function () {
    "use strict";
    var script = document.currentScript;
    if (!script || window.top !== window) return;   // not inside the companion's own frame
    var base = new URL(".", script.src);
    var OPEN = "m53-companion-open";
    // Filled in by build.py: the chapters the companion searches.
    var SCOPE = "__SCOPE__";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    /* ---------------------------------------------- button and panel */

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
        "width:430px;max-width:calc(100vw - 24px);height:min(760px,calc(100vh - 140px));min-height:min(420px,calc(100vh - 60px));background:#fff;",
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
        // Below 800px PreTeXt pins its navigation bar (36px) to the bottom.
        "@media (max-width:800px){#m53-companion-button{right:12px;bottom:50px}",
        "#m53-companion-panel{bottom:44px;height:calc(100vh - 60px)}}",
        "@media (max-width:600px){#m53-companion-panel{left:6px;right:6px;width:auto;max-width:none}}",
        "@media print{#m53-companion-button,#m53-companion-panel{display:none!important}}",
    ].join("");
    document.head.appendChild(style);

    var button = document.createElement("button");
    button.type = "button";
    button.id = "m53-companion-button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "m53-companion-panel");
    button.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
        '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
        '<path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>' +
        "<span>Search the notes</span>";
    if (document.getElementById("m53-tutor-fab")) button.classList.add("m53-above-tutor");

    var panel = document.createElement("div");
    panel.id = "m53-companion-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "m53-companion-title");
    panel.innerHTML =
        '<div id="m53-companion-bar"><h2 id="m53-companion-title">Search the notes <small>· ' + SCOPE + " (prototype)</small></h2>" +
        '<button type="button" id="m53-companion-close" aria-label="Close the search">&times;</button></div>';
    var frame = null;

    function openPanel(focus) {
        if (!frame) {
            frame = document.createElement("iframe");
            frame.id = "m53-companion-frame";
            frame.title = "Search the notes";
            frame.src = new URL("index.html", base).href;
            frame.addEventListener("load", function () {
                if (panel.dataset.focusOnLoad === "1") {
                    frame.contentWindow.postMessage({ source: "m53-launcher", action: "focus" }, location.origin);
                    delete panel.dataset.focusOnLoad;
                }
            });
            panel.appendChild(frame);
            if (focus) panel.dataset.focusOnLoad = "1";
        } else if (focus) {
            frame.focus();
            frame.contentWindow.postMessage({ source: "m53-launcher", action: "focus" }, location.origin);
        }
        panel.classList.add("m53-open");
        button.hidden = true;
        button.setAttribute("aria-expanded", "true");
        try { sessionStorage.setItem(OPEN, "1"); } catch (e) {}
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
        if (event.data.action === "close") {
            closePanel();
        } else if (event.data.action === "open") {
            var page = String(event.data.page || "");
            var id = String(event.data.id || "");
            var here = location.pathname.split("/").pop() || "";
            if (panelCoversText()) closePanel(true);
            if (page === here) {
                if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
                reveal(id, true);
            } else if (/^[\w.-]+\.html$/.test(page)) {
                location.href = page + "#" + encodeURIComponent(id);
            }
        }
    });

    document.body.appendChild(button);
    document.body.appendChild(panel);
    try {
        if (sessionStorage.getItem(OPEN) === "1") openPanel(false);
    } catch (e) {}
})();
