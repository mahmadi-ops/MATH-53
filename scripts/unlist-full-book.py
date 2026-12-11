#!/usr/bin/env python3
"""Keep the complete book unlisted.

The `full` target is the complete book: every section, whatever the release
list in publication/student.ptx says.  It is deployed for the instructor in a
folder of its own (its `deploy-dir` in project.ptx).  No page of the site links
to that folder.  This script

  1. marks every page of the build of `full` with

         <meta name="robots" content="noindex, nofollow">

     so that search engines leave the folder out of their results, and
  2. stops, with exit status 1, if a page of another deployed target links
     into that folder.

Run it after `pretext build --deploys` and before `pretext deploy`; the deploy
workflow does.

    python3 scripts/unlist-full-book.py
    python3 scripts/unlist-full-book.py --check --site output/stage

With --check nothing is written, and a page without the mark is an error.
With --site DIR the staged site in DIR is looked at, not the builds.

The folder is unlisted, not private: anyone who has its address can open it,
and the repository is public.  See scripts/HANDOUTS.md, "The complete book".
"""

import argparse
import posixpath
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent

MARK = b'<meta name="robots" content="noindex, nofollow">'
HAS_MARK = re.compile(rb'<meta\b[^>]*\bname\s*=\s*["\']robots["\'][^>]*\bnoindex\b', re.I)
HEAD = re.compile(rb"<head\b[^>]*>", re.I)
HTML_OPEN = re.compile(rb"<html\b[^>]*>", re.I)
DOCTYPE = re.compile(rb"<!doctype\b[^>]*>", re.I)
# Attributes that hold an address.
ADDRESS = re.compile(
    rb'\b(?:href|src|action|data|poster)\s*=\s*(?:"([^"]*)"|\'([^\']*)\')', re.I
)


def project():
    """The deployed targets of project.ptx: name -> (build folder, deploy folder)."""
    root = ET.parse(ROOT / "project.ptx").getroot()
    output = root.get("output-dir", "output")
    stage = root.get("stage", posixpath.join(output, "stage"))
    targets = {}
    for target in root.iter("target"):
        deploy = target.get("deploy-dir")
        if deploy is None:
            continue
        name = target.get("name")
        build = ROOT / output / target.get("output-dir", name)
        targets[name] = (build, posixpath.normpath(deploy))
    return targets, ROOT / stage


def site_prefix():
    """The address the site is published at, from the publication file."""
    text = (ROOT / "publication" / "publication.ptx").read_text(encoding="utf-8")
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    found = re.search(r'<baseurl\s+href="([^"]+)"', text)
    if not found:
        return None, None
    base = found.group(1).rstrip("/") + "/"
    return base, urlsplit(base).path


def mark(page, check):
    """Mark one page.  Returns 'marked', 'had' (already marked) or 'missing'."""
    data = page.read_bytes()
    if HAS_MARK.search(data):
        return "had"
    if check:
        return "missing"
    for pattern in (HEAD, HTML_OPEN, DOCTYPE):
        found = pattern.search(data)
        if found:
            cut = found.end()
            data = data[:cut] + b"\n" + MARK + data[cut:]
            break
    else:
        data = MARK + b"\n" + data
    page.write_bytes(data)
    return "marked"


def site_path(address, page_path, base, prefix):
    """Where an address on a page leads, as a path inside the site, or None."""
    address = address.strip()
    if base and address.startswith(base):
        path = address[len(base):]
    elif re.match(r"[a-zA-Z][a-zA-Z0-9+.-]*:", address) or address.startswith("//"):
        return None  # another site, or mailto:, data:, javascript:
    elif address.startswith("/"):
        if not prefix or not address.startswith(prefix):
            return None
        path = address[len(prefix):]
    else:
        path = posixpath.join(posixpath.dirname(page_path), address)
    path = re.split(r"[?#]", path, maxsplit=1)[0]
    return posixpath.normpath(path) if path else None


def links_into(folder, pages, base, prefix):
    """Every (page, address) among `pages` that leads into `folder`."""
    found = []
    for page, page_path in pages:
        for match in ADDRESS.finditer(page.read_bytes()):
            address = (match.group(1) or match.group(2) or b"").decode("utf-8", "replace")
            path = site_path(address, page_path, base, prefix)
            if path is not None and (path == folder or path.startswith(folder + "/")):
                found.append((page_path, address))
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--target", default="full", help="the unlisted target (default: full)")
    parser.add_argument("--check", action="store_true", help="write nothing; a page without the mark is an error")
    parser.add_argument("--site", metavar="DIR", help="look at the staged site in DIR, not at the builds")
    args = parser.parse_args()

    targets, _stage = project()
    if args.target not in targets:
        print(f"The target `{args.target}` has no deploy-dir in project.ptx: it is not deployed, nothing to do.")
        return 0
    build, folder = targets[args.target]
    if folder in (".", ""):
        print(f"The target `{args.target}` is deployed at the site root; it cannot be unlisted.", file=sys.stderr)
        return 1

    if args.site:
        site = Path(args.site)
        if not site.is_absolute():
            site = ROOT / site
        unlisted = site / folder
        pages = [
            (page, page.relative_to(site).as_posix())
            for page in sorted(site.rglob("*.html"))
            if unlisted not in page.parents
        ]
        where = f"{site.relative_to(ROOT) if ROOT in site.parents else site}"
    else:
        unlisted = build
        pages = []
        for name, (other, deploy) in targets.items():
            if name == args.target:
                continue
            if not other.is_dir():
                print(f"No build of `{name}` in {other.relative_to(ROOT)}; run `pretext build --deploys` first.", file=sys.stderr)
                return 1
            for page in sorted(other.rglob("*.html")):
                rel = page.relative_to(other).as_posix()
                pages.append((page, rel if deploy == "." else posixpath.join(deploy, rel)))
        where = "the builds of " + ", ".join(n for n in targets if n != args.target)

    if not unlisted.is_dir():
        print(f"No complete book in {unlisted}; run `pretext build --deploys` first.", file=sys.stderr)
        return 1
    own = sorted(unlisted.rglob("*.html"))
    if not own:
        print(f"No page in {unlisted}.", file=sys.stderr)
        return 1

    failed = False

    counts = {"marked": 0, "had": 0, "missing": 0}
    missing = []
    for page in own:
        result = mark(page, args.check)
        counts[result] += 1
        if result == "missing":
            missing.append(page.relative_to(unlisted).as_posix())
    if missing:
        failed = True
        print(f"FAIL: {len(missing)} of {len(own)} pages of {folder}/ do not tell search engines to skip them:", file=sys.stderr)
        for name in missing[:10]:
            print(f"  {name}", file=sys.stderr)
        if len(missing) > 10:
            print(f"  ... and {len(missing) - 10} more", file=sys.stderr)
    elif args.check:
        print(f"All {len(own)} pages of {folder}/ tell search engines to skip them.")
    else:
        print(f"{folder}/: {len(own)} pages; marked {counts['marked']}, {counts['had']} already carried the mark.")

    base, prefix = site_prefix()
    found = links_into(folder, pages, base, prefix)
    if found:
        failed = True
        print(f"FAIL: {len(found)} links into {folder}/ from pages that students see:", file=sys.stderr)
        for page_path, address in found[:20]:
            print(f"  {page_path}: {address}", file=sys.stderr)
        if len(found) > 20:
            print(f"  ... and {len(found) - 20} more", file=sys.stderr)
    else:
        print(f"No link into {folder}/ on the {len(pages)} other pages ({where}).")

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
