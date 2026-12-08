#!/usr/bin/env python3
"""Check the "build a counterexample" matrix builder of Section 10.3 after a website build.

The builder asks for a 3 x 2 matrix Q with orthonormal columns and at least
three zero entries, and then shows that Q^T Q = I_2 while Q Q^T is not I_3.
This script recomputes every product with exact fractions, drives the page in
Chromium (mouse and keyboard, three widths), and checks that the figure in the
book grows with the builder.

--write-preview also saves the screenshot that the print version of the figure
uses, generated-assets/preview/int-counterexample-orthonormal-columns-preview.png.

  python3 scripts/check-counterexample-orthonormal-columns.py [--site-root output/web]
      [--chrome /usr/bin/chromium] [--write-preview]
"""
from fractions import Fraction
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = 'external/demos/counterexample-orthonormal-columns.html'
BOOK_PAGE = 'sec-orthogonal-bases-projections.html'
FRAME_ID = 'int-counterexample-orthonormal-columns'
PREVIEW = ROOT / f'generated-assets/preview/{FRAME_ID}-preview.png'

# entries row by row; the last four are not counterexamples for this challenge
MATRICES = [
    ['1', '0', '0', '1', '0', '0'],
    ['3/5', '0', '4/5', '0', '0', '1'],
    ['0', '-1', '0.6', '0', '0.8', '0'],
    ['0', '5/13', '1', '0', '0', '−12/13'],
    ['1/3', '2/3', '2/3', '1/3', '2/3', '-2/3'],   # orthonormal, but no zeros
    ['1', '1', '0', '0', '0', '0'],                 # unit columns, not orthogonal
    ['1', '0', '1', '1', '0', '0'],                 # columns not of length 1
    ['2', '0', '0', '0', '0', '1/2'],               # orthogonal, wrong lengths
]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def exact(entries):
    """The facts the page must report, from exact fractions."""
    q = [Fraction(e.replace('−', '-')) for e in entries]
    rows = [q[0:2], q[2:4], q[4:6]]
    cols = [[r[0] for r in rows], [r[1] for r in rows]]
    dot = lambda u, v: sum(a * b for a, b in zip(u, v))
    qtq = [[dot(cols[i], cols[j]) for j in range(2)] for i in range(2)]
    qqt = [[dot(rows[i], rows[j]) for j in range(3)] for i in range(3)]
    zeros = sum(1 for e in q if e == 0)
    passed = {'length-1': qtq[0][0] == 1, 'length-2': qtq[1][1] == 1, 'orthogonal': qtq[0][1] == 0, 'zeros': zeros >= 3}
    differing = sum(1 for i in range(3) for j in range(3) if qqt[i][j] != (1 if i == j else 0))
    return {'qtq': qtq, 'qqt': qqt, 'passed': passed, 'accepted': all(passed.values()), 'differing': differing}


def shown(text):
    """Parse the page's data-matrix attribute ("a,b;c,d") into fractions."""
    return [[Fraction(e.replace('−', '-')) for e in row.split(',')] for row in text.split(';')]


def fill(page, entries, keyboard=False):
    page.get_by_role('button', name='Reset', exact=True).click()
    for i, value in enumerate(entries):
        page.locator('[data-matrix-entry]').nth(i).fill(value)
    if keyboard:
        page.locator('[data-matrix-entry]').nth(5).press('Enter')
    else:
        page.get_by_role('button', name='Check', exact=True).click()


def check_page(page, base):
    page.goto(base + PAGE, wait_until='load')
    for n, entries in enumerate(MATRICES):
        want = exact(entries)
        fill(page, entries, keyboard=(n % 2 == 1))
        got = {li.get_attribute('data-condition'): li.get_attribute('data-passed') == 'true'
               for li in page.locator('#condition-results li').all()}
        assert got == want['passed'], (entries, got, want['passed'])
        assert shown(page.locator('#matrix-facts .math-matrix').get_attribute('data-matrix')) == want['qtq'], entries
        state = page.locator('#feedback-status').get_attribute('data-state')
        assert (state == 'success') == want['accepted'], (entries, state)
        button = page.locator('#show-verification')
        assert button.is_visible() == want['accepted'], entries
        if want['accepted']:
            button.click()
            matrices = page.locator('#verification .math-matrix')
            assert shown(matrices.nth(0).get_attribute('data-matrix')) == [[1, 0], [0, 1]], entries
            assert shown(matrices.nth(1).get_attribute('data-matrix')) == want['qqt'], entries
            assert want['qqt'] != [[1, 0, 0], [0, 1, 0], [0, 0, 1]] and want['differing'] >= 1, entries
            assert page.locator('#other-product .differs').count() == want['differing'], entries
            assert 'the claim is false' in page.locator('#verification').inner_text()
            button.click()
            assert not page.locator('#verification').is_visible()
    print(f'PASS: {len(MATRICES)} matrices; conditions, Q^T Q and Q Q^T agree with exact arithmetic; '
          'Q Q^T is never the identity for an accepted matrix', flush=True)

    # entries the builder cannot read
    fill(page, ['1', '0', '0', '1', '0', ''])
    assert page.locator('#feedback-status').get_attribute('data-state') == 'error'
    assert page.locator('#input-errors li').count() == 1 and not page.locator('#results').is_visible()
    fill(page, ['1/0', 'x', '0', '1', '0', '0'])
    assert page.locator('#input-errors li').count() == 2
    assert page.locator('[data-matrix-entry][aria-invalid="true"]').count() == 2
    # hint and reset
    hint = page.get_by_role('button', name='Hint', exact=True)
    hint.click()
    assert page.locator('#hint').is_visible() and hint.get_attribute('aria-expanded') == 'true'
    page.get_by_role('button', name='Reset', exact=True).click()
    assert not page.locator('#hint').is_visible() and page.locator('#feedback-status').inner_text() == ''
    assert all(page.locator('[data-matrix-entry]').nth(i).input_value() == '' for i in range(6))
    print('PASS: blank and unreadable entries are reported and marked; Hint and Reset work', flush=True)


def check_layout(browser, base):
    for width in (360, 820, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 900})
        page.route('https://**/*', lambda route: route.abort())
        page.goto(base + PAGE, wait_until='load')
        fill(page, MATRICES[1])
        page.locator('#show-verification').click()
        assert page.evaluate('document.documentElement.scrollWidth') <= width, width
        for box in (page.locator(s).bounding_box() for s in ('#check-matrix', '#show-verification', '#q11')):
            assert box['height'] >= 44, (width, box)
        page.close()
    print('PASS: no sideways scrolling at 360, 820 and 1280 px; controls at least 44 px tall', flush=True)


def check_frame(browser, base):
    page = browser.new_page(viewport={'width': 1100, 'height': 1000})
    page.route('https://**/*', lambda route: route.abort())
    page.goto(base + BOOK_PAGE, wait_until='load')
    frame_el = page.locator('#' + FRAME_ID)
    frame_el.scroll_into_view_if_needed()
    frame = page.frame_locator('#' + FRAME_ID)
    frame.locator('#check-matrix').wait_for()

    def fits():
        page.wait_for_timeout(600)
        inner = frame.locator('body').evaluate('b => Math.ceil(b.getBoundingClientRect().height)')
        outer = frame_el.bounding_box()['height']
        assert inner <= outer <= inner + 6, (inner, outer)
        return outer
    before = fits()
    for i, value in enumerate(MATRICES[1]):
        frame.locator('[data-matrix-entry]').nth(i).fill(value)
    frame.locator('#check-matrix').click()
    frame.locator('#show-verification').click()
    after = fits()
    assert after > before + 200, (before, after)
    page.close()
    print('PASS: the figure in the book grows with the results and the verification', flush=True)


def write_preview(browser, base):
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    context = browser.new_context(viewport={'width': 560, 'height': 700}, device_scale_factor=2, reduced_motion='reduce')
    page = context.new_page()
    page.route('https://**/*', lambda route: route.abort())
    page.goto(base + PAGE, wait_until='load')
    page.evaluate('document.fonts.ready')
    page.screenshot(path=str(PREVIEW), full_page=True)
    context.close()
    print(f'wrote {PREVIEW.relative_to(ROOT)}', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--site-root', type=Path, default=ROOT / 'output/web', help='Built website directory')
    parser.add_argument('--chrome', default='/usr/bin/chromium', help='Chromium or Chrome executable')
    parser.add_argument('--write-preview', action='store_true', help='Also save the print preview image of the figure')
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(args.site_root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=args.chrome, headless=True, args=['--no-sandbox'])
            page = browser.new_page(viewport={'width': 1100, 'height': 1000})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.route('https://**/*', lambda route: route.abort())
            check_page(page, base)
            assert not errors, errors
            page.close()
            check_layout(browser, base)
            check_frame(browser, base)
            if args.write_preview:
                write_preview(browser, base)
            browser.close()
    finally:
        server.shutdown()
    print('All checks of the orthonormal-columns counterexample builder passed.')


if __name__ == '__main__':
    main()
