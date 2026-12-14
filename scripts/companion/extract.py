"""Read the built pages of the complete book and cut them into search units.

Used by build.py.  Everything here works on the HTML that PreTeXt wrote, so the
numbers, titles and addresses are exactly the ones a reader sees.

A unit is one of

  example     an example: its title and statement, and (kept apart) its solution
  definition  a definition (and, for a definition of several terms in a
              list, each item on its own as well)
  theorem     a theorem, algorithm, principle, lemma, corollary or proposition
              (statement only)
  proof       the proof of one of those
  remark      a remark or note
  passage     a run of the section's own paragraphs, about 120 words at most,
              never across a subsection boundary
  figure      a figure: its caption, its text description (from PreFigure's
              annotations), and for an interactive one the explorer's address

Every unit also keeps the ids its cross-references point to ("refs"), for
the map of connections and the prerequisites.

Figures, interactive pages and Sage cells are left out.  The answers and the
feedback of the true/false problems are left out too: they would give the
answers away in a preview.
"""

import html
import re
from pathlib import Path

import lxml.html as LH

THEOREM_LIKE = {"theorem", "algorithm", "principle", "lemma", "corollary", "proposition", "fact"}
REMARK_LIKE = {"remark", "note", "observation", "warning", "insight"}
DEFINITION_LIKE = {"definition"}

# Never shown, never searched.
DROP = (
    "contains(@class,'autopermalink')"
    " or self::figure"
    " or self::iframe"
    " or self::script"
    " or self::style"
    " or self::button"
    " or self::input"
    " or self::img"
    " or self::svg"
    " or contains(@class,'image-box')"
    " or contains(@class,'interactive-iframe-container')"
    " or contains(@class,'sagecell')"
    " or @data-component='answer'"
    " or @data-component='feedback'"
)

PASSAGE_WORDS = 120


def classes(el):
    return set((el.get("class") or "").split())


def words(text):
    return " ".join(text.split())


def heading_parts(el):
    """(type, number, title) of the heading directly inside a block."""
    head = el.xpath("./summary//*[contains(@class,'heading')] | ./*[contains(@class,'heading')]")
    if not head:
        return "", "", ""
    head = head[0]

    def part(name):
        found = head.xpath(f".//span[contains(concat(' ',@class,' '),' {name} ')]")
        return words(found[0].text_content()) if found else ""

    return part("type"), part("codenumber"), part("title").rstrip(".")


def clean_copy(el):
    """A deep copy of `el` without the parts that are never shown."""
    copy = LH.fromstring(LH.tostring(el, encoding="unicode"))
    for bad in copy.xpath(f".//*[{DROP}]"):
        bad.drop_tree()
    return copy


def text_of(el):
    """Plain text, with the LaTeX of the math left in place."""
    return words(clean_copy(el).text_content())


# ---------------------------------------------------------------- preview HTML
#
# A preview is rebuilt from scratch out of a few tags, so nothing of the page's
# markup, scripts or styles comes along.  The math stays as LaTeX between
# \( \) or in a <div class="dm">, for MathJax in the companion to typeset.

def _preview(el, out):
    tag = el.tag if isinstance(el.tag, str) else ""
    cls = classes(el)
    if tag and el.xpath(f"self::*[{DROP}]"):
        if el.tail:
            out.append(html.escape(el.tail))
        return
    if "heading" in cls and tag in ("h3", "h4", "h5", "h6"):
        # The (a), (b) of the parts of a problem.
        label = words(el.text_content())
        if label:
            out.append(f"<span class=\"part\">{html.escape(label)}</span> ")
        if el.tail:
            out.append(html.escape(el.tail))
        return
    if "displaymath" in cls:
        out.append("<div class=\"dm\">" + html.escape(el.text_content().strip()) + "</div>")
        if el.tail:
            out.append(html.escape(el.tail))
        return

    open_tag = close_tag = ""
    if tag == "div" and "para" in cls and "logical" not in cls:
        open_tag, close_tag = "<p>", "</p>"
    elif tag in ("ol", "ul") and el.get("data-component"):
        # A Runestone true/false problem is a list in the markup; only its
        # statement is kept (its answers and feedback are dropped above).
        pass
    elif tag in ("ol", "ul"):
        kind = "ol" if tag == "ol" else "ul"
        style = ""
        if "lower-alpha" in cls:
            style = " type=\"a\""
        open_tag, close_tag = f"<{kind}{style}>", f"</{kind}>"
    elif tag == "li":
        open_tag, close_tag = "<li>", "</li>"
    elif tag in ("em", "i", "dfn"):
        open_tag, close_tag = "<em>", "</em>"
    elif tag in ("strong", "b"):
        open_tag, close_tag = "<strong>", "</strong>"
    elif tag in ("sub", "sup"):
        open_tag, close_tag = f"<{tag}>", f"</{tag}>"
    elif tag == "p":
        open_tag, close_tag = "<p>", "</p>"

    out.append(open_tag)
    if el.text:
        out.append(html.escape(el.text))
    for child in el:
        _preview(child, out)
    out.append(close_tag)
    if el.tail:
        out.append(html.escape(el.tail))


def preview_html(elements):
    out = []
    for el in elements:
        tail, el.tail = el.tail, None
        _preview(el, out)
        el.tail = tail
    text = "".join(out)
    text = re.sub(r"<p>\s*</p>", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


# ------------------------------------------------------- cross-references

def refs_of(elements):
    """The ids that a block's cross-references point to, in order, once each."""
    out = []
    for el in elements:
        for href in el.xpath(".//a[contains(concat(' ',@class,' '),' xref ')]/@href"):
            target = href.split("#", 1)[1] if "#" in href else Path(href).stem
            if target and target not in out:
                out.append(target)
    return out


# --------------------------------------------------------------- figures
#
# A figure is searched by its caption.  Its text description (the nonvisual
# alternative) comes from the PreFigure annotation file when there is one:
# the spoken description of the whole diagram and of its parts.

def prefigure_description(site, cml):
    path = Path(site) / cml
    if not path.exists():
        return ""
    try:
        root = LH.etree.parse(str(path)).getroot()
    except Exception:
        return ""
    notes = root.findall(".//annotation")
    if not notes:
        return ""
    by_id = {n.get("id"): n for n in notes}
    top = notes[0]
    parts = [top.get("speech2") or top.get("speech") or ""]
    for child in top.findall("./children/active"):
        n = by_id.get((child.text or "").strip())
        if n is not None:
            parts.append(n.get("speech2") or n.get("speech") or "")
            for grand in n.findall("./children/active"):
                g = by_id.get((grand.text or "").strip())
                if g is not None and (g.get("speech2") or g.get("speech")):
                    parts.append(g.get("speech2") or g.get("speech"))
    text = ". ".join(p.strip().rstrip(".") for p in parts if p and p.strip())
    return (text + ".") if text else ""


# ------------------------------------------------------------------- the units

def section_heading(section):
    head = section.xpath("./*[contains(concat(' ',@class,' '),' heading ')]")
    if not head:
        return "", ""
    head = head[0]
    number = head.xpath(".//span[contains(@class,'codenumber')]")
    title = head.xpath(".//span[contains(@class,'title')]")
    return (words(number[0].text_content()) if number else "",
            words(title[0].text_content()) if title else "")


def subsection_label(sub):
    head = sub.xpath("./*[contains(concat(' ',@class,' '),' heading ')]")
    if not head:
        return ""
    head = head[0]
    number = head.xpath(".//span[contains(@class,'codenumber')]")
    title = head.xpath(".//span[contains(@class,'title')]")
    number = words(number[0].text_content()) if number else ""
    title = words(title[0].text_content()) if title else ""
    return (number + " " + title).strip()


def is_inside_block(el, stop):
    """True if `el` sits inside an example, a theorem-like block, a figure, ..."""
    parent = el.getparent()
    while parent is not None and parent is not stop:
        tag = parent.tag
        cls = classes(parent)
        if tag in ("article", "details", "figure", "aside", "table") or cls & {
            "solutions", "ptx-runestone-container", "sidebyside", "image-box",
            "interactive-iframe-container", "sagecell-sage",
        }:
            return True
        parent = parent.getparent()
    return False


def page_units(page_path):
    """Every search unit of one section page."""
    page = Path(page_path).name
    doc = LH.parse(str(page_path)).getroot()
    found = doc.xpath("//section[contains(concat(' ',@class,' '),' section ')]")
    if not found:
        return None
    section = found[0]
    number, title = section_heading(section)
    section_label = f"{number} {title}".strip()

    units = []

    def where_of(el):
        sub = el.xpath("ancestor::section[contains(concat(' ',@class,' '),' subsection ')][1]")
        return subsection_label(sub[0]) if sub else section_label

    def add(kind, el, label, title, html_parts, text, extra="", refs=None):
        units.append({
            "id": el.get("id"),
            "kind": kind,
            "label": label,
            "title": title,
            "page": page,
            "sec": section.get("id") or Path(page).stem,
            "section": section_label,
            "where": where_of(el),
            "html": preview_html(html_parts),
            "text": text,
            "extra": extra,
            "refs": refs if refs is not None else refs_of([el]),
        })

    # Examples.
    for ex in section.xpath(".//details[contains(concat(' ',@class,' '),' example ')]"):
        kind_name, num, ttl = heading_parts(ex)
        body = ex.xpath("./article[contains(@class,'knowl__content')]")
        if not body:
            continue
        body = clean_copy(body[0])
        solutions = body.xpath(".//*[contains(concat(' ',@class,' '),' solutions ')]")
        solution_text = " ".join(words(s.text_content()) for s in solutions)
        for s in solutions:
            s.drop_tree()
        add("example", ex, f"{kind_name or 'Example'} {num}".strip(), ttl,
            list(body), words(body.text_content()), solution_text)

    # Definitions, theorems, remarks, and proofs.
    for art in section.xpath(".//article[@id]"):
        cls = classes(art)
        if "knowl__content" in cls or "task" in cls or "exercise-like" in cls:
            continue
        if art.xpath("ancestor::details[contains(concat(' ',@class,' '),' example ')]"):
            continue
        if cls & DEFINITION_LIKE:
            kind = "definition"
        elif cls & THEOREM_LIKE:
            kind = "theorem"
        elif cls & REMARK_LIKE:
            kind = "remark"
        else:
            continue
        kind_name, num, ttl = heading_parts(art)
        body = clean_copy(art)
        for head in body.xpath("./*[contains(@class,'heading')]"):
            head.drop_tree()
        # A proof is either inside the block or (PreTeXt's usual place) the
        # folded block right after it.
        inner = body.xpath(".//*[contains(concat(' ',@class,' '),' hiddenproof ') or contains(concat(' ',@class,' '),' proof ')]")
        for p in inner:
            p.drop_tree()
        proofs = [clean_copy(p) for p in inner]
        after = art.getnext()
        while after is not None and isinstance(after.tag, str) and classes(after) & {"hiddenproof", "proof"}:
            proofs.append(clean_copy(after))
            after = after.getnext()
        proof_parts = []
        for p in proofs:
            for head in p.xpath(".//summary | .//*[contains(concat(' ',@class,' '),' heading ')]"):
                head.drop_tree()
            content = p.xpath(".//*[contains(@class,'knowl__content')]")
            proof_parts.append(content[0] if content else p)
        proof_texts = [words(p.text_content()) for p in proof_parts]
        proof_html = preview_html(proof_parts) if proof_parts else ""
        label = f"{kind_name} {num}".strip()
        add(kind, art, label, ttl, list(body), words(body.text_content()))
        # A definition that defines several terms, one per item of a list
        # (Definition 1.33: pivot positions, basic variables, free
        # variables), is also searched item by item, so that a question about
        # one of the terms is not diluted by the others.  Each such unit shows
        # the whole definition; the search keeps the best one per definition.
        if kind == "definition":
            items = [li for li in body.xpath(".//li") if li.xpath(".//dfn")]
            if len(items) >= 2:
                whole = units[-1]
                for li in items:
                    units.append(dict(whole, text=words(li.text_content()), facet=True))
        if proof_texts and any(proof_texts):
            units.append({
                "id": (proofs[0].get("id") or art.get("id")),
                "kind": "proof",
                "label": f"Proof of {label}",
                "title": ttl,
                "page": page,
                "section": section_label,
                "where": where_of(art),
                "html": proof_html,
                "text": " ".join(proof_texts),
                "extra": "",
                "anchor_parent": art.get("id"),
                "sec": section.get("id") or Path(page).stem,
                "refs": [art.get("id")] + [r for r in refs_of(proofs) if r != art.get("id")],
            })

    # Passages: the section's own paragraphs (and lists), in runs.
    blocks = []
    for el in section.xpath(".//div[contains(concat(' ',@class,' '),' para ')][@id] | .//ol[@id] | .//ul[@id]"):
        if is_inside_block(el, section):
            continue
        # A paragraph inside a logical paragraph or a list is taken with it.
        parent = el.getparent()
        skip = False
        while parent is not None and parent is not section:
            if (parent.tag == "div" and "para" in classes(parent) and parent.get("id")) or parent.tag in ("ol", "ul"):
                skip = True
                break
            parent = parent.getparent()
        if skip:
            continue
        text = text_of(el)
        if not text:
            continue
        blocks.append((el, where_of(el), text))

    run, run_where, run_words = [], None, 0
    def flush():
        nonlocal run, run_words
        if run:
            first = run[0][0]
            add("passage", first, "", "", [b[0] for b in run], " ".join(b[2] for b in run),
                refs=refs_of([b[0] for b in run]))
            units[-1]["label"] = run_where
        run, run_words = [], 0

    for el, where, text in blocks:
        n = len(text.split())
        if run and (where != run_where or run_words + n > PASSAGE_WORDS):
            flush()
        run_where = where
        run.append((el, where, text))
        run_words += n
    flush()

    # Figures: searched by caption; described in words for a reader who
    # cannot see them; an interactive one keeps the address of its explorer.
    site_dir = Path(page_path).parent
    for fig in section.xpath(".//figure[@id]"):
        caption = fig.xpath("./figcaption")
        if not caption:
            continue
        cap = clean_copy(caption[0])
        # (fig_number, not number: that is the section's own number, returned
        # below; reusing it gave the section the number of its last figure.)
        fig_number = cap.xpath(".//span[contains(@class,'codenumber')]")
        fig_number = words(fig_number[0].text_content()).rstrip(".") if fig_number else ""
        for head in cap.xpath(".//span[contains(@class,'type')] | .//span[contains(@class,'codenumber')]"):
            head.drop_tree()
        frame = fig.xpath(".//iframe/@src")
        cml = fig.xpath(".//*[@data-cml]/@data-cml")
        alt = fig.xpath(".//img/@alt")
        description = prefigure_description(site_dir, cml[0]) if cml else ""
        if not description and alt:
            description = words(alt[0])
        add("figure", fig, f"Figure {fig_number}".strip(), "", [cap], words(cap.text_content()))
        units[-1]["interactive"] = frame[0] if frame else ""
        units[-1]["opener"] = (fig.xpath(".//*[contains(@class,'interactive-iframe-container__opener')]//a/@href") or [""])[0]
        units[-1]["description"] = description

    # Book order.
    order = {el.get("id"): i for i, el in enumerate(section.iter()) if isinstance(el.tag, str) and el.get("id")}
    units.sort(key=lambda u: order.get(u.get("anchor_parent") or u["id"], 10**9) + (0.5 if u["kind"] == "proof" else 0))
    return {"page": page, "number": number, "title": title, "units": units}


def macros(page_path):
    """The LaTeX macros the book defines, for MathJax in the companion."""
    doc = LH.parse(str(page_path)).getroot()
    found = doc.xpath("//*[@id='latex-macros']")
    return found[0].text_content().strip() if found else ""


def chapter_pages(site, chapters):
    """The section pages of the given chapters, in book order.

    A section page is one whose <section class="section"> carries a number
    "c.s" with c in `chapters`.  The order is the order of the contents list.
    """
    site = Path(site)
    toc_page = next((p for p in sorted(site.glob("sec-*.html"))), None) or next(site.glob("*.html"))
    doc = LH.parse(str(toc_page)).getroot()
    order = []
    for a in doc.xpath("//nav[contains(@class,'ptx-toc')]//a[@href]"):
        href = a.get("href").split("#")[0]
        if href and href not in order:
            order.append(href)
    wanted = []
    for href in order:
        path = site / href
        if not path.name.startswith("sec-") or not path.exists():
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        m = re.search(r'<section class="section"[^>]*>\s*<h[1-6][^>]*>.*?<span class="codenumber">(\d+)\.(\d+)</span>', text, re.S)
        if m and m.group(1) in chapters:
            wanted.append(path)
    return wanted


# ------------------------------------------------------ terms of each chapter
#
# What each chapter is about, so that the companion can tell a student that a
# question belongs to a chapter it does not search yet ("the inverse of a
# matrix is in Chapter 4").  Taken from the defined terms (<dfn>) and from the
# titles of chapters and sections.

TERM = re.compile(r"^[a-z][a-z' -]*[a-z]$")
LEAD = re.compile(r"^(the|a|an|some|more|its|first|further|second)\s+")
TRAIL = re.compile(r"\s+(of|in|and|to|for|with|on|as|by|its)$")


def _phrases(text):
    text = re.sub(r"\\\(.*?\\\)", " ", text)          # inline math
    out = []
    for part in re.split(r"[,:;()?!.—–]|\s+and\s+|\s+versus\s+|\s+vs\s+", text):
        part = " ".join(part.lower().split())
        for _ in range(3):
            part = LEAD.sub("", part)
            part = TRAIL.sub("", part)
        part = part.replace("’", "'")
        if part and TERM.match(part) and len(part.split()) <= 4:
            out.append(part)
    return out


def book_terms(site):
    """[(term, chapter)] for every chapter of the book."""
    site = Path(site)
    found = []
    for page in sorted(site.glob("*.html")):
        text = page.read_text(encoding="utf-8", errors="replace")
        m = re.search(r'<section class="(section|chapter)"[^>]*>\s*<h[1-6][^>]*>.*?<span class="codenumber">(\d+)(?:\.(\d+))?</span>', text, re.S)
        if not m:
            continue
        chapter = m.group(2)
        doc = LH.fromstring(text)
        heads = doc.xpath("//section[contains(concat(' ',@class,' '),' section ') or contains(concat(' ',@class,' '),' chapter ')][1]/*[contains(@class,'heading')]//span[contains(@class,'title')]")
        for h in heads[:1]:
            for p in _phrases(h.text_content()):
                found.append((p, chapter))
        for d in doc.xpath("//dfn[contains(concat(' ',@class,' '),' terminology ')]"):
            t = " ".join(d.text_content().split()).strip(" :.,;")
            if t and TERM.match(t) and len(t.split()) <= 4:
                found.append((t, chapter))
    return sorted(set(found), key=lambda x: (int(x[1]), x[0]))
