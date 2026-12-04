#!/usr/bin/env python3
"""List the cross-references that staged release has to watch.

The student notes (target `web`) publish a section only when its label is in
the release list of publication/student.ptx (see scripts/HANDOUTS.md).  A
cross-reference from published content to content that is not published is a
PreTeXt error, so this script reads the source, without building anything, and
reports three things.

1. Forward references: an <xref> in one section that points into a LATER
   section.  They break if sections are released in book order, because the
   earlier section is public before the later one.
2. References from outside any section (a chapter introduction, the front
   matter) into a section.  They break as long as that section is withheld.
3. For the release list as it stands: every <xref> from content that would be
   published to content that would be withheld.  This list must be empty for
   the `web` target to build.

Kinds 1 and 2 treat every <section> of the book as a unit that will be
released on its own, whether or not it carries a `component` attribute yet, so
they also count the chapters that are not staged so far.

Usage:
  python3 scripts/check-release.py                      # whole book
  python3 scripts/check-release.py --chapter ch-linear-systems
  python3 scripts/check-release.py --released "sec-a sec-b"   # try a list
  python3 scripts/check-release.py --strict             # exit 1 if list 3 is not empty

Requires lxml, which the pretext package installs.
"""

import argparse
import sys
from pathlib import Path

from lxml import etree

ROOT = Path(__file__).resolve().parent.parent
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
XI = "http://www.w3.org/2001/XInclude"


def local(el):
    return etree.QName(el).localname if isinstance(el.tag, str) else ""


def load(main):
    """Parse the main file and resolve xi:include by hand, remembering which
    file every included element came from (lxml drops that for files that sit
    in the same folder as the file that includes them)."""
    files = {}

    def parse(path):
        root = etree.parse(str(path)).getroot()
        files[root] = path
        for inc in list(root.iter("{%s}include" % XI)):
            child = parse((path.parent / inc.get("href")).resolve())
            child.tail = inc.tail
            inc.getparent().replace(inc, child)
        return root

    root = parse(Path(main).resolve())
    base = Path(main).resolve().parent
    return root, {el: str(path.relative_to(base)) for el, path in files.items()}


def source_file(el, files):
    """File an element came from."""
    while el is not None:
        if el in files:
            return files[el]
        el = el.getparent()
    return "?"


def release_unit(el):
    """Nearest enclosing <section>, or None for content outside every section."""
    while el is not None:
        if local(el) == "section":
            return el
        el = el.getparent()
    return None


def chapter_of(el):
    while el is not None:
        if local(el) in ("chapter", "appendix", "frontmatter", "backmatter"):
            return el
        el = el.getparent()
    return None


def components(el):
    """Labels of the element and of all its ancestors that carry @component."""
    labels = []
    while el is not None:
        if el.get("component"):
            labels.append(el.get("component").strip())
        el = el.getparent()
    return labels


def released_labels(publication):
    """The include list of a publication file, or None when it has no list."""
    pub = etree.parse(str(publication)).getroot()
    version = pub.find("source/version")
    if version is None or version.get("include") is None:
        return None
    return set(version.get("include").split())


def describe(el):
    if el is None:
        return "(outside any section)"
    return el.get(XML_ID) or local(el)


def refs_of(xref):
    """All ids an <xref> points to: @ref (may be a list), @first and @last."""
    out = []
    for name in ("ref", "first", "last"):
        value = xref.get(name)
        if value:
            out.extend(value.replace(",", " ").split())
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--main", default="source/main.ptx", help="main source file")
    ap.add_argument("--publication", default="publication/student.ptx",
                    help="publication file holding the release list")
    ap.add_argument("--released", help="try this space-separated release list "
                    "instead of the one in the publication file")
    ap.add_argument("--chapter", help="report only cross-references that sit in "
                    "this chapter (its xml:id)")
    ap.add_argument("--strict", action="store_true",
                    help="exit with status 1 when the release list would not build")
    a = ap.parse_args()

    root, files = load(ROOT / a.main)
    by_id = {el.get(XML_ID): el for el in root.iter() if isinstance(el.tag, str) and el.get(XML_ID)}
    order = {id(sec): n for n, sec in enumerate(el for el in root.iter() if isinstance(el.tag, str) and local(el) == "section")}

    if a.released is not None:
        released = set(a.released.split())
    else:
        pub = ROOT / a.publication
        released = released_labels(pub) if pub.exists() else None

    def published(el):
        if released is None:  # no version list: everything is processed
            return True
        return all(label in released for label in components(el))

    forward, into_section, broken, dangling = [], [], [], []
    for xref in root.iter("xref"):
        chapter = chapter_of(xref)
        if a.chapter and (chapter is None or chapter.get(XML_ID) != a.chapter):
            continue
        src = release_unit(xref)
        where = f"{source_file(xref, files)}:{xref.sourceline}"
        for ref in refs_of(xref):
            target = by_id.get(ref)
            if target is None:
                dangling.append((where, describe(src), ref, "(no such xml:id)"))
                continue
            dst = release_unit(target)
            row = (where, describe(src), ref, describe(dst))
            if src is not None and dst is not None and order[id(dst)] > order[id(src)]:
                forward.append(row)
            if src is None and dst is not None:
                into_section.append(row)
            if published(xref) and not published(target):
                broken.append(row)

    def table(title, rows, note):
        print(f"\n{title}: {len(rows)}")
        print(note)
        if rows:
            w = [max(len(r[i]) for r in rows) for i in range(4)]
            print(f"  {'where':<{w[0]}}  {'from':<{w[1]}}  {'ref':<{w[2]}}  to")
            for r in rows:
                print(f"  {r[0]:<{w[0]}}  {r[1]:<{w[1]}}  {r[2]:<{w[2]}}  {r[3]}")

    scope = f"chapter {a.chapter}" if a.chapter else "whole book"
    print(f"Cross-references checked in: {scope}")
    table("1. From a section to a later section", forward,
          "   These break when sections are released in book order.")
    table("2. From outside any section into a section", into_section,
          "   These break while the section they point to is withheld.")
    if released is None:
        print("\n3. No release list (no source/version/@include): every section is published.")
    else:
        labelled = sorted({c for el in root.iter() if isinstance(el.tag, str) for c in ([el.get('component')] if el.get('component') else [])})
        withheld = [c for c in labelled if c not in released]
        print(f"\nRelease list: {' '.join(sorted(released)) or '(empty)'}")
        print(f"Withheld components: {' '.join(withheld) or '(none)'}")
        unknown = sorted(released - set(labelled))
        if unknown:
            print(f"Labels in the list that no element carries: {' '.join(unknown)}")
        table("3. From published content into withheld content", broken,
              "   Each of these is a PreTeXt error; the list must be empty to build.")
    if dangling:
        table("References to an xml:id that does not exist", dangling, "")
    if a.strict and (broken or dangling):
        sys.exit(1)


if __name__ == "__main__":
    main()
