#!/usr/bin/env python3
"""Check the lecture handouts: nothing gives an answer away, and every number
matches the book.

The checks, in the order they run:

  source    The generated source is up to date and holds no solution, answer,
            hint or proof; every feedback is a nudge from nudges.xml; every
            numbering placeholder is empty.
  latex     The handouts built as LaTeX (through a temporary project outside
            the repository, so nothing is deployed) contain no Answer, Solution
            or Hint block, no nudge text, and no "True." or "False." line.
  numbers   Every kept definition, theorem, example, figure and numbered
            equation carries the same name and number in the handouts as in
            the complete book.  Needs both built: use --build, or run
            `pretext build full --no-generate` and
            `pretext build handouts --no-generate` first.
  browser   Each handout page and its print preview in headless Chromium: the
            placeholders are invisible and absent from the accessibility tree,
            every workspace has its set height on the web page and some height
            in the print preview, no self-checking part is answered
            and no feedback shows, the mathematics is typeset, headings are in
            order, images have descriptions, links have text.  With --pdf-dir
            it also saves each print preview as a PDF, to look at.

Usage:
  python3 scripts/check-handouts.py --build                 # source, latex, numbers
  python3 scripts/check-handouts.py --build --browser --pdf-dir /tmp/handout-pdfs
      [--mathjax-dir node_modules]   # serve cdn.jsdelivr.net/npm/* from a local
                                     # node_modules folder (for offline machines)
      [--chrome /path/to/chrome]

The browser check requires: pip install playwright && playwright install chromium
"""

import argparse
import functools
import http.server
import re
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

from lxml import etree, html

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "source"
HANDOUTS = SOURCE / "handouts"
NUDGES = ROOT / "scripts" / "handouts" / "nudges.xml"
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
CDN = "https://cdn.jsdelivr.net/npm/"
REVEALING = ("solution", "answer", "hint", "proof")

failures = []


def ok(message):
    print(f"  ok    {message}")


def fail(message):
    failures.append(message)
    print(f"  FAIL  {message}")


def squash(text):
    return " ".join(text.split())


def local(el):
    return etree.QName(el).localname if isinstance(el.tag, str) else ""


def nudge_texts():
    root = etree.parse(str(NUDGES)).getroot()
    return {n.get("ref"): squash("".join(n.itertext())) for n in root.findall("nudge")}


def nudge_phrases():
    """For each nudge, its longest run of plain words (no mathematics, no
    cross-reference): enough to recognise the nudge in any output."""
    root = etree.parse(str(NUDGES)).getroot()
    phrases = {}
    for n in root.findall("nudge"):
        runs = []
        for el in n.iter():
            if not isinstance(el.tag, str):
                continue
            if local(el) not in ("m", "md", "xref") and el.text:
                runs.append(squash(el.text))
            if el.tail and el is not n:
                runs.append(squash(el.tail))
        phrases[n.get("ref")] = max(runs, key=len).strip(" .,;:")
    return phrases


def handout_files():
    return sorted(HANDOUTS.glob("*.ptx"))


# ---------------------------------------------------------------------------
def check_source():
    print("source")
    run = subprocess.run([sys.executable, str(ROOT / "scripts" / "make-handouts.py"), "--check"],
                         capture_output=True, text=True)
    if run.returncode == 0:
        ok(run.stdout.strip())
    else:
        fail("generated source is out of date: run scripts/make-handouts.py\n" + run.stdout + run.stderr)
    nudges = set(nudge_texts().values())
    counts = {"feedback": 0, "stub": 0, "kept": 0, "yes": 0, "proofs": 0}
    for path in handout_files():
        root = etree.parse(str(path)).getroot()
        name = path.name
        for el in root.iter():
            if not isinstance(el.tag, str):
                continue
            tag = local(el)
            if tag == "proof" and el.get("workspace") and len(el) == 0 and not (el.text or "").strip():
                counts["proofs"] += 1      # an empty proof: "Proof." and room to write it
            elif tag in REVEALING:
                fail(f"{name}: holds a <{tag}> (line {el.sourceline})")
            if tag == "feedback":
                counts["feedback"] += 1
                text = squash("".join(el.itertext()))
                right_blank = local(el.getparent()) == "test" and el.getparent().get("correct") == "yes"
                if right_blank:
                    counts["yes"] += 1
                    if text != "Yes.":       # a correct blank is answered with a bare "Yes."
                        fail(f"{name}: the feedback of a correct blank says more than Yes. (line {el.sourceline})")
                elif text not in nudges:
                    fail(f"{name}: a <feedback> is not a nudge of nudges.xml (line {el.sourceline})")
            ident = el.get(XML_ID) or ""
            if ident.startswith("stub-"):
                counts["stub"] += 1
                content = squash("".join(el.itertext()))
                empty_remark = tag == "remark" and len(el) == 0 and not content
                equation = tag == "p" and content == "0" and [local(c) for c in el] == ["md"]
                if not (empty_remark or equation):
                    fail(f"{name}: placeholder {ident} is not empty")
            elif ident and tag not in ("handout", "task"):
                counts["kept"] += 1
            if tag in ("example", "question", "problem") and not el.get("workspace") and el.find("task") is None:
                fail(f"{name}: example {ident} has no workspace")
        intro = root.find("introduction/p")
        if intro is None or "screen reader" not in "".join(intro.itertext()):
            fail(f"{name}: does not start with the line for screen-reader users")
    ok(f"{len(handout_files())} handouts: no solution, answer, hint or proof "
       f"({counts['proofs']} empty proofs with room to write); "
       f"{counts['feedback']} feedbacks, all nudges (or the bare Yes. of a correct blank, "
       f"{counts['yes']} times); {counts['stub']} empty placeholders")


# ---------------------------------------------------------------------------
def check_latex(keep_dir=None):
    print("latex")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(keep_dir) if keep_dir else Path(tmp)
        tmp.mkdir(parents=True, exist_ok=True)
        (tmp / "project.ptx").write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            f'<project ptx-version="2" source="{SOURCE}" publication="{ROOT / "publication"}" '
            f'output-dir="{tmp / "output"}">\n  <targets>\n'
            '    <target name="handouts-latex" format="latex" source="handouts.ptx" publication="handouts.ptx"/>\n'
            "  </targets>\n</project>\n", encoding="utf-8")
        run = subprocess.run(["pretext", "build", "handouts-latex", "--no-generate"],
                             cwd=tmp, capture_output=True, text=True)
        tex = tmp / "output" / "handouts-latex" / "handouts.tex"
        if run.returncode != 0 or not tex.exists():
            fail("the LaTeX build failed:\n" + run.stdout[-2000:] + run.stderr[-2000:])
            return
        if "PTX:ERROR" in run.stdout + run.stderr:
            fail("the LaTeX build reported a PTX error")
        body = tex.read_text(encoding="utf-8").split(r"\begin{document}", 1)[1]
        body = "\n".join(ln for ln in body.split("\n") if not ln.lstrip().startswith("%"))
        found = False
        for pattern, what in (
                (r"\\begin\{(solution|answer|hint)\}", "a solution, answer or hint environment"),
                (r"\\textbf\{[^}]*\b(Answer|Solution|Hint)\b[^}]*\}", "an Answer, Solution or Hint heading"),
                (r"\\blocktitlefont\{?(Answer|Solution|Hint)", "an Answer, Solution or Hint heading"),
                (r"(?m)(^|[\s{])(True|False)\.(\s|$|\\|%|\})", 'a "True." or "False." line')):
            hits = re.findall(pattern, body)
            if hits:
                found = True
                fail(f"handouts.tex contains {what} ({len(hits)} times)")
        # A proof may only hold its workspace: \par\rule{...}{2.5in}%
        for proof in re.findall(r"\\begin\{proof\}\{[^}]*\}\{[^}]*\}\{[^}]*\}(.*?)\\end\{proof\}", body, flags=re.S):
            rest = re.sub(r"\\par|\\rule\{[^}]*\}\{[^}]*\}|\\vspace\*?\{[^}]*\}|%|\s", "", proof)
            if rest:
                found = True
                fail(f"handouts.tex contains a proof with content: {rest[:80]}")
        flat = squash(body)
        for ref, phrase in nudge_phrases().items():
            if phrase in flat:
                found = True
                fail(f"handouts.tex contains the nudge of {ref}")
        stubs = len(re.findall(r"\{stub-[^}]*\}", body))
        if not found:
            ok(f"handouts.tex ({len(body.splitlines())} lines): no Answer, Solution or Hint block, "
               f'no nudge text, no "True." or "False." line; {stubs} numbering placeholders '
               "show in LaTeX, as expected")


# ---------------------------------------------------------------------------
def numbers_in(output_dir):
    """id -> (type name, number) for every numbered block, and id -> equation
    tags inside it, read from a built HTML site."""
    blocks, tags = {}, {}
    for page in sorted(Path(output_dir).glob("*.html")):
        tree = html.parse(str(page)).getroot()
        if tree is None:
            continue
        for el in tree.iter():
            if not isinstance(el.tag, str) or not el.get("id"):
                continue
            ident = el.get("id")
            if el.tag not in ("article", "details", "figure", "section") or ident in blocks:
                continue
            for cand in el.iter("h1", "h2", "h3", "h4", "h5", "h6", "figcaption"):
                owner = cand.getparent()
                while owner is not None and not owner.get("id"):
                    owner = owner.getparent()
                kind = cand.xpath('.//span[@class="type"]/text()')
                number = cand.xpath('.//span[@class="codenumber"]/text()')
                if owner is el and number and (kind or cand.tag == "figcaption"):
                    # A subfigure's caption has a number, "(a)", but no type.
                    blocks[ident] = ((kind[0].strip() if kind else "Subfigure"), number[0].strip())
                    tags[ident] = re.findall(r"\\tag\{([^}]*)\}", html.tostring(el, encoding="unicode"))
                    break
    return blocks, tags


def check_numbers(full_dir, handouts_dir):
    print("numbers")
    if not (full_dir / "index.html").exists() or not (handouts_dir / "index.html").exists():
        fail("build `full` and `handouts` first (or pass --build)")
        return
    book, book_tags = numbers_in(full_dir)
    hand, hand_tags = numbers_in(handouts_dir)
    kept = []
    for path in handout_files():
        root = etree.parse(str(path)).getroot()
        for el in root.iter():
            ident = el.get(XML_ID) if isinstance(el.tag, str) else None
            if ident and not ident.startswith("stub-") and local(el) not in ("task", "p"):
                kept.append((path.name, local(el), ident))
    bad = 0
    compared = []
    for name, tag, ident in kept:
        # A self-checking problem without parts carries a label of its own,
        # "handout-" plus its xml:id, and PreTeXt uses the label as its HTML id.
        if ident not in hand and "handout-" + ident in hand:
            hand[ident] = hand["handout-" + ident]
            hand_tags[ident] = hand_tags.get("handout-" + ident, [])
        if ident not in hand and ident not in book:
            continue  # unnumbered in both, such as a display in a kept paragraph
        if ident not in hand:
            fail(f"{name}: {tag} {ident} has no number on the handout page")
            bad += 1
        elif ident not in book:
            fail(f"{name}: {tag} {ident} was not found in the complete book")
            bad += 1
        elif (hand[ident][1:] if tag == "handout" else hand[ident]) != (book[ident][1:] if tag == "handout" else book[ident]):
            fail(f"{name}: {ident} is {' '.join(hand[ident])} in the handout and "
                 f"{' '.join(book[ident])} in the book")
            bad += 1
        else:
            compared.append((ident, hand[ident]))
            if tag != "handout" and hand_tags.get(ident) and hand_tags[ident] != book_tags.get(ident, [])[:len(hand_tags[ident])]:
                fail(f"{name}: the equation numbers inside {ident} differ: "
                     f"{hand_tags[ident]} in the handout, {book_tags.get(ident)} in the book")
                bad += 1
    if not bad:
        kinds = {}
        for _, (kind, _) in compared:
            kinds[kind] = kinds.get(kind, 0) + 1
        summary = ", ".join(f"{n} {k}" for k, n in sorted(kinds.items()))
        ok(f"{len(compared)} kept items carry the book's name and number ({summary})")
    return compared


# ---------------------------------------------------------------------------
def serve(directory):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=str(directory))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


PAGE_FACTS = r"""() => {
  const visible = el => {
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  };
  const main = document.querySelector('.ptx-content') || document.querySelector('.print-preview') || document.body;
  const levels = Array.from(main.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(visible).map(h => +h.tagName[1]);
  const jumps = [];
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) jumps.push(levels[i - 1] + '>' + levels[i]);
  return {
    stubs: document.querySelectorAll('[id^="stub-"]').length,
    stubsVisible: Array.from(document.querySelectorAll('[id^="stub-"]')).filter(visible).map(e => e.id),
    stubsNotRemoved: Array.from(document.querySelectorAll('[id^="stub-"]')).filter(e => getComputedStyle(e).display !== 'none').map(e => e.id),
    stubNumbers: Array.from(document.querySelectorAll('[id^="stub-"] .codenumber')).map(e => e.textContent.replace(/\.$/, '').trim()),
    workspaces: Array.from(main.querySelectorAll('.workspace')).map(w => Math.round(w.getBoundingClientRect().height)),
    // Each block with a workspace fills the window below the sticky navigation bar.
    screenShort: Array.from(document.querySelectorAll('.handout:not(.printout) :is(article:has(> .workspace), article:has(> .para > .workspace)), .handout:not(.printout) > .para:has(> .workspace)'))
        .filter(b => b.getBoundingClientRect().height < innerHeight - (document.querySelector('.ptx-navbar') || {offsetHeight: 0}).offsetHeight - 1)
        .map(b => b.id),
    // The look of the book: olive panels for examples, true/false problems and checkpoints.
    offTheme: Array.from(main.querySelectorAll('article.example-like, article.activity, article.exploration, article.exercise-like:not(.task)'))
        .filter(b => !document.documentElement.classList.contains('dark-mode') && getComputedStyle(b).backgroundColor !== 'rgb(237, 240, 230)')
        .map(b => b.id)
        // ... and their titles in the panel's color, with no bar of the theme.
        .concat(Array.from(main.querySelectorAll(':is(article.example-like, article.activity, article.exploration, article.exercise-like:not(.task), article.proof) > .heading'))
            .filter(h => getComputedStyle(h).backgroundColor !== 'rgba(0, 0, 0, 0)')
            .map(h => h.parentElement.id + ' (title bar)')),
    // The writing space under a Parsons problem is for paper only.
    parsonsSpaceShown: Array.from(main.querySelectorAll('.handout:not(.printout) article.exercise-like:has(.parsons) > .workspace'))
        .filter(visible).map(w => w.parentElement.id),
    workspaceSizes: Array.from(main.querySelectorAll('.workspace:not(article.exercise-like:has(.parsons) > .workspace)')).map(w => ({
        id: (w.closest('[id]') || {}).id, space: w.dataset.space || '',
        height: w.getBoundingClientRect().height,
        border: getComputedStyle(w).borderTopStyle })),
    examples: main.querySelectorAll('article.example-like, details.example-like').length,
    checked: main.querySelectorAll('.runestone input:checked').length,
    radios: main.querySelectorAll('.runestone input[type=radio], .runestone input[type=checkbox]').length,
    blanksFilled: Array.from(main.querySelectorAll('.runestone input[type=number], .runestone input[type=text]')).filter(i => i.value !== '').length,
    blanks: main.querySelectorAll('.runestone input[type=number], .runestone input[type=text]').length,
    // (An <alert> of the book is an <em class="alert">, a run-in heading and not a feedback box.)
    feedbackShown: Array.from(main.querySelectorAll('[id$="_feedback"], .alert:not(em), [role=status]')).filter(e => visible(e) && e.textContent.trim()).map(e => e.textContent.trim().slice(0, 80)),
    math: main.querySelectorAll('mjx-container').length,
    mathErrors: main.querySelectorAll('mjx-merror, [data-mjx-error]').length,
    rawMath: (main.innerText.match(/\\\(|\\begin\{/g) || []).length,
    headingJumps: jumps,
    h1: Array.from(document.querySelectorAll('h1')).filter(visible).length,
    imagesNoAlt: Array.from(main.querySelectorAll('img')).filter(i => !i.hasAttribute('alt')).map(i => i.src.split('/').pop()),
    svgNoName: Array.from(main.querySelectorAll('svg')).filter(s => visible(s) && !s.closest('mjx-container') && !s.closest('button, a, summary')
        && !(s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.getAttribute('aria-describedby') || s.querySelector('title') || s.getAttribute('aria-hidden') === 'true' || s.closest('[aria-describedby], [aria-label], [aria-hidden=true]'))).length,
    emptyLinks: Array.from(main.querySelectorAll('a[href]')).filter(a => visible(a) && !(a.textContent.trim() || a.getAttribute('aria-label') || a.getAttribute('title') || a.querySelector('img[alt]'))).map(a => a.getAttribute('href')),
    vagueLinks: Array.from(main.querySelectorAll('a[href]')).filter(a => /^(here|click here|link|this)$/i.test(a.textContent.trim())).map(a => a.textContent.trim()),
    lang: document.documentElement.getAttribute('lang'),
    title: document.title,
    pages: document.querySelectorAll('.onepage').length,
    // A Parsons problem starts with no block in its drop area, and on paper
    // (the print preview) shows none of its blocks.
    parsonsPlaced: main.querySelectorAll('.parsons .answer .block').length,
    // Sage cells: all of them on the page, none in the print preview.
    sageCells: main.querySelectorAll('.ptx-sagecell').length,
    sagePrinted: Array.from(main.querySelectorAll('.printout .ptx-sagecell')).filter(visible).length,
    parsonsPrinted: Array.from(main.querySelectorAll('.printout .parsons :is(.block, pre.parsonsblocks)')).filter(visible).length,
    // A proof shows only its heading and its workspace (room to write it).  The
    // empty drop area of a Parsons problem is a div.answer of Runestone; it is
    // checked by parsonsPlaced instead.
    answersShown: main.querySelectorAll('.solution-like, .hint, .answer:not(.parsons .answer), .solution, .hiddenproof').length
        + Array.from(main.querySelectorAll('.proof')).filter(p => Array.from(p.children).some(c =>
            !c.matches('.heading, .workspace, .workspace-container, .autopermalink'))).length
        + Array.from(main.querySelectorAll('.type')).filter(t => /^(Answer|Solution|Hint|Proof)$/.test(t.textContent.trim())).length,
  };
}"""


def check_browser(handouts_dir, pdf_dir, mathjax_dir, chrome):
    print("browser")
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        fail("playwright is not installed: pip install playwright && playwright install chromium")
        return
    nudges = nudge_phrases()
    pages = [p.stem for p in handout_files()]
    sage_count = {p.stem: sum(1 for e in etree.parse(str(p)).getroot().iter("sage")) for p in handout_files()}
    httpd = serve(handouts_dir)
    base = f"http://127.0.0.1:{httpd.server_address[1]}/"
    root = Path(mathjax_dir) if mathjax_dir else None
    if pdf_dir:
        Path(pdf_dir).mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = (pw.chromium.launch(executable_path=chrome, args=["--no-sandbox"]) if chrome
                   else pw.chromium.launch())
        page = browser.new_page(viewport={"width": 1100, "height": 1400})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))

        def handle(route):
            url = route.request.url
            if url.startswith(base):
                return route.continue_()
            if url.startswith(CDN) and root is None:
                return route.continue_()
            if url.startswith(CDN):
                parts = url[len(CDN):].split("?")[0].split("/")
                if parts[0].startswith("@"):
                    pkg, rest = parts[0] + "/" + parts[1].split("@")[0], parts[2:]
                else:
                    pkg, rest = parts[0].split("@")[0], parts[1:]
                path = root.joinpath(pkg, *rest)
                if path.is_file():
                    ctype = "application/javascript" if path.suffix == ".js" else None
                    return route.fulfill(path=str(path), content_type=ctype)
            return route.abort()  # other external resources are not needed here
        page.route("**/*", handle)

        def settle():
            page.wait_for_function(
                "() => window.MathJax && MathJax.startup && MathJax.startup.promise", timeout=60000)
            page.evaluate("() => MathJax.startup.promise")
            page.wait_for_timeout(2500)

        for name in pages:
            for view, query in (("page", ""), ("print preview", f"?printpreview={name}")):
                label = f"{name}, {view}"
                page.goto(base + name + ".html" + query, wait_until="load")
                settle()
                facts = page.evaluate(PAGE_FACTS)
                text = squash(page.evaluate("() => document.body.innerText"))
                problems = []
                if facts["stubsVisible"]:
                    problems.append(f"placeholders visible: {facts['stubsVisible']}")
                if facts["stubsNotRemoved"]:
                    problems.append(f"placeholders not removed with display: none: {facts['stubsNotRemoved']}")
                shown = [n for n in facts["stubNumbers"] if re.search(rf"\bRemark {re.escape(n)}(?!\d)", text)]
                if shown:
                    problems.append(f"the heading of a placeholder shows: Remark {shown}")
                if view == "print preview":
                    if facts["pages"] < 1:
                        problems.append("the print preview made no pages")
                    if any(h < 40 for h in facts["workspaces"]):
                        problems.append(f"a workspace is collapsed: {facts['workspaces']}")
                if facts["checked"]:
                    problems.append(f"{facts['checked']} choices are already selected")
                if facts["blanksFilled"]:
                    problems.append(f"{facts['blanksFilled']} blanks are already filled in")
                if facts["feedbackShown"]:
                    problems.append(f"feedback shows: {facts['feedbackShown']}")
                for ref, phrase in nudges.items():
                    if phrase in text:
                        problems.append(f"the nudge of {ref} shows before any answer")
                if facts["answersShown"]:
                    problems.append("an answer, solution, hint or proof block is on the page")
                if facts["parsonsPlaced"]:
                    problems.append(f"{facts['parsonsPlaced']} Parsons blocks are already in place")
                if facts["parsonsPrinted"]:
                    problems.append(f"{facts['parsonsPrinted']} Parsons blocks show in the print preview")
                if facts["sagePrinted"]:
                    problems.append(f"{facts['sagePrinted']} Sage cells show in the print preview")
                if view == "page" and facts["sageCells"] != sage_count[name]:
                    problems.append(f"{facts['sageCells']} Sage cells on the page, "
                                    f"{sage_count[name]} in the handout")
                if facts["mathErrors"] or facts["rawMath"] or not facts["math"]:
                    problems.append(f"mathematics not typeset: {facts['math']} formulas, "
                                    f"{facts['mathErrors']} errors, {facts['rawMath']} left raw")
                if view == "page":
                    # Each workspace has at least the height set in settings.xml.
                    short = []
                    for w in facts["workspaceSizes"]:
                        m = re.fullmatch(r"([\d.]+)(in|cm)", w["space"])
                        want = float(m.group(1)) * (96 if m.group(2) == "in" else 96 / 2.54) if m else None
                        if want is None or w["height"] < want - 1:
                            short.append(f"{w['id']} ({w['space'] or 'no size'}: {w['height']:.0f}px)")
                    if short:
                        problems.append(f"workspace missing or too small on the page: {short}")
                    if facts["parsonsSpaceShown"]:
                        problems.append(f"writing space under a Parsons problem on the web page: {facts['parsonsSpaceShown']}")
                    if facts["screenShort"]:
                        problems.append(f"blocks that do not fill the window: {facts['screenShort']}")
                    if facts["offTheme"]:
                        problems.append(f"blocks without the book's olive panel: {facts['offTheme']}")
                    if not facts["workspaceSizes"] and facts["examples"]:
                        problems.append("no workspace on the page")
                    if facts["headingJumps"]:
                        problems.append(f"heading levels skip: {facts['headingJumps']}")
                    if facts["h1"] != 1:
                        problems.append(f"{facts['h1']} visible h1 headings")
                    if facts["imagesNoAlt"]:
                        problems.append(f"images without alt: {facts['imagesNoAlt']}")
                    if facts["svgNoName"]:
                        problems.append(f"{facts['svgNoName']} drawings without a description")
                    if facts["emptyLinks"] or facts["vagueLinks"]:
                        problems.append(f"links without descriptive text: {facts['emptyLinks'] + facts['vagueLinks']}")
                    if not facts["lang"]:
                        problems.append("the page does not declare its language")
                    # What a screen reader is given: the accessibility tree.
                    tree = page.locator("body").aria_snapshot()
                    heard = [n for n in facts["stubNumbers"] if re.search(rf"Remark {re.escape(n)}(?!\d)", tree)]
                    if "stub-" in tree or heard:
                        problems.append(f"a placeholder is in the accessibility tree: Remark {heard}")
                if problems:
                    for p in problems:
                        fail(f"{label}: {p}")
                else:
                    extra = (f"{facts['pages']} pages, workspace heights {facts['workspaces']} px"
                             if view == "print preview" else
                             f"{facts['stubs']} placeholders hidden, {len(facts['workspaceSizes'])} workspaces "
                             f"at their set height, {facts['math']} formulas, "
                             f"{facts['radios']} unanswered choices, {facts['blanks']} empty blanks"
                             + (f", {facts['sageCells']} Sage cells" if facts['sageCells'] else ""))
                    ok(f"{label}: {extra}")
                if view == "print preview" and pdf_dir:
                    out = Path(pdf_dir) / f"{name}.pdf"
                    page.emulate_media(media="print")
                    out.write_bytes(page.pdf(prefer_css_page_size=True, print_background=True))
                    page.emulate_media(media="screen")
                    print(f"        saved {out}")
        if errors:
            print(f"        (page errors ignored, from blocked external services: {sorted(set(errors))[:3]})")
        browser.close()
    httpd.shutdown()


# ---------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--build", action="store_true",
                    help="build the targets `full` and `handouts` first (with --no-generate)")
    ap.add_argument("--browser", action="store_true", help="also run the browser check")
    ap.add_argument("--pdf-dir", help="save each print preview as a PDF in this folder")
    ap.add_argument("--mathjax-dir", help="a node_modules folder to serve the CDN from")
    ap.add_argument("--chrome", help="path to a Chrome/Chromium executable")
    ap.add_argument("--latex-dir", help="keep the temporary LaTeX build in this folder")
    a = ap.parse_args()

    check_source()
    if a.build:
        for target in ("full", "handouts"):
            run = subprocess.run(["pretext", "build", target, "--no-generate"],
                                 cwd=ROOT, capture_output=True, text=True)
            out = run.stdout + run.stderr
            if run.returncode != 0 or "PTX:ERROR" in out:
                fail(f"`pretext build {target}` reported errors")
            else:
                print(f"built {target} with zero PTX errors")
    check_latex(a.latex_dir)
    check_numbers(ROOT / "output" / "full", ROOT / "output" / "handouts")
    if a.browser:
        check_browser(ROOT / "output" / "handouts", a.pdf_dir, a.mathjax_dir, a.chrome)

    print()
    if failures:
        print(f"{len(failures)} check(s) FAILED")
        sys.exit(1)
    print("All handout checks passed.")


if __name__ == "__main__":
    main()
