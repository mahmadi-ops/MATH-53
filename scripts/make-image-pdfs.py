#!/usr/bin/env python3
"""Write the PDF twin of SVG images in assets/images, for the print build.

LaTeX cannot read an SVG. PreTeXt therefore takes an image that the source
names without an extension, such as

    <image source="images/ch1-unique-planes" width="90%">

from ch1-unique-planes.svg for the web and from ch1-unique-planes.pdf for
print, and the print build stops if the PDF is missing. (It also stops on a
source that names the .svg file outright.)

This script prints each SVG from headless Chromium on a page of exactly the
SVG's own size, so the PDF shows what a browser shows: the embedded Pagella,
the white halo behind the labels, and the subscripts. cairosvg, which makes
the PDFs of the PreFigure diagrams, cannot be used for these images: it draws
the halo (paint-order: stroke) over the letters and has no glyphs for the
Unicode subscripts of x₁, x₂, x₃.

    python scripts/make-image-pdfs.py                 every image listed in IMAGES
    python scripts/make-image-pdfs.py NAME [NAME ...]  only these (no extension)
    python scripts/make-image-pdfs.py --check          no browser: is every PDF there?

Run it after regenerating one of the SVGs (scripts/make-chapter-one-planes.py,
scripts/check-geometry-explorers.py --write-previews, scripts/make-mindmap-figure.py)
and commit the PDF with the SVG. Add a new image's name to IMAGES.

Requires Playwright with a Chromium or Chrome executable.
"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
import sys
import threading

from lxml import etree as ET
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
FOLDER = ROOT / 'assets' / 'images'
# SVG images that are not PreFigure diagrams and have no generator that writes
# their PDF. (ch2-translated-solutions is written, PDF included, by
# make-translated-solutions-static.py; the PreFigure diagrams by
# build-book-figures.py --standalone.)
IMAGES = (
    'ch1-unique-planes', 'ch1-no-solution-planes', 'ch1-infinitely-many-planes',
    'ch1-parallel-planes', 'ch1-two-parallel-planes', 'ch1-prism-planes',
    'solution-set-static', 'transformation-geometry-static', 'change-of-basis-static',
    'recognition-mindmap',
)
sys.dont_write_bytecode = True


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def size(path):
    """Width and height of the drawing in CSS pixels, from its viewBox."""
    box = ET.parse(str(path)).getroot().get('viewBox')
    assert box, f'{path.name} has no viewBox'
    width, height = [float(value) for value in re.split(r'[ ,]+', box.strip())[2:]]
    return width, height


def check():
    """Every image the source uses is readable by both builds. Returns the problems found."""
    problems = []
    for source in sorted((ROOT / 'source').rglob('*.ptx')):
        for image in ET.parse(str(source)).iter('image'):
            name = image.get('source')
            if not name:
                continue
            where = f'{source.relative_to(ROOT)}:{image.sourceline}'
            path = ROOT / 'assets' / name
            if path.suffix == '.svg':
                problems.append(f'{where}: source="{name}" names an SVG, which LaTeX cannot read; drop the extension')
            elif path.suffix:
                if not path.is_file():
                    problems.append(f'{where}: {name} is missing')
            else:
                for suffix, build in (('.svg', 'web'), ('.pdf', 'print')):
                    if not path.with_name(path.name + suffix).is_file():
                        problems.append(f'{where}: assets/{name}{suffix} is missing (the {build} build reads it)')
    for name in IMAGES:
        if not (FOLDER / (name + '.svg')).is_file():
            problems.append(f'IMAGES lists {name}, but assets/images/{name}.svg does not exist')
    return problems


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('names', nargs='*', help='image names without extension (default: all of IMAGES)')
    parser.add_argument('--check', action='store_true', help='only verify that the source and the files agree')
    parser.add_argument('--chrome', help='path to a Chrome or Chromium executable')
    args = parser.parse_args()
    if args.check:
        problems = check()
        for problem in problems:
            print('FAIL:', problem)
        if problems:
            sys.exit(1)
        print('PASS: every image in the source has the files the web and print builds read')
        return

    names = args.names or IMAGES
    for name in names:
        assert (FOLDER / (name + '.svg')).is_file(), f'assets/images/{name}.svg does not exist'
    chrome = args.chrome or next((p for p in ('chromium', 'chromium-browser', 'google-chrome') if shutil.which(p)), None)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/assets/images/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=shutil.which(chrome) if chrome else None, args=['--no-sandbox'])
            page = browser.new_page()
            external = []
            page.on('request', lambda request: external.append(request.url) if not request.url.startswith(base) else None)
            for name in names:
                source = FOLDER / (name + '.svg')
                width, height = size(source)
                # Print the SVG on a page of exactly its own size.
                page.set_viewport_size({'width': round(width), 'height': round(height)})
                page.goto(base + source.name + f'?v={source.stat().st_mtime_ns}', wait_until='networkidle')
                page.evaluate('document.fonts.ready')
                page.pdf(path=str(source.with_suffix('.pdf')), width=f'{width}px', height=f'{height}px',
                         print_background=False, page_ranges='1')
                print('Wrote', source.with_suffix('.pdf').relative_to(ROOT), flush=True)
            browser.close()
            assert not external, external      # the images carry their own fonts
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
