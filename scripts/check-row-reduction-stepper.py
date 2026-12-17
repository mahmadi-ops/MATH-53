#!/usr/bin/env python3
"""Check the row-reduction stepper in real Chromium after a website build.

Uses the authoring environment's Playwright and installed Chromium. All external
requests are blocked: the stepper, including its Pagella font, must work offline.
The book page's unrelated external-service errors do not affect these checks.

Everything the page computes is compared with arithmetic done here, separately,
with Python's Fraction. The three worked examples are read from the book's
source, operations included, and replayed in the page one arrow at a time.

--write-preview also saves the screenshot that the print version of the figure
uses, generated-assets/preview/int-row-reduction-stepper-preview.png.
"""
import argparse
from fractions import Fraction
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from itertools import product
from pathlib import Path
import random
import re
import threading
from urllib.parse import urlsplit

from lxml import etree
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'source/linear-systems/sec-row-reduction.ptx'
WIDGET = 'external/demos/row-reduction-stepper.html'
SECTION = 'sec-row-reduction.html'
FRAME = 'int-row-reduction-stepper'
PREVIEW = ROOT / f'generated-assets/preview/{FRAME}-preview.png'
EXAMPLES = ('eg-unique-solution', 'eg-no-solution-rr', 'eg-infinitely-many-rr')
GREEN = 'rgb(237, 240, 230)'
SUBSCRIPTS = '₀₁₂₃₄₅₆₇₈₉'
XML_ID = '{http://www.w3.org/XML/1998/namespace}id'


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


# ---------------------------------------------------------------------------
# Independent exact arithmetic. Rows are numbered from 1, as in the book.
# ---------------------------------------------------------------------------
def interchange(first, second):
    return {'kind': 'interchange', 'first': first, 'second': second}


def scaling(k, row):
    return {'kind': 'scaling', 'k': Fraction(k), 'row': row}


def replacement(k, source, target):
    return {'kind': 'replacement', 'k': Fraction(k), 'source': source, 'target': target}


def apply(matrix, operation):
    rows = [row[:] for row in matrix]
    if operation['kind'] == 'interchange':
        a, b = operation['first'] - 1, operation['second'] - 1
        rows[a], rows[b] = rows[b], rows[a]
    elif operation['kind'] == 'scaling':
        i = operation['row'] - 1
        rows[i] = [operation['k'] * entry for entry in rows[i]]
    else:
        j, i = operation['source'] - 1, operation['target'] - 1
        rows[i] = [operation['k'] * read + entry for read, entry in zip(rows[j], rows[i])]
    return rows


def leads(matrix):
    """Column of each row's first nonzero entry, None for a zero row."""
    return [next((c for c, entry in enumerate(row) if entry), None) for row in matrix]


def is_ref(matrix):
    columns = leads(matrix)
    nonzero = [c for c in columns if c is not None]
    zeros_last = all(c is None for c in columns[len(nonzero):])
    return zeros_last and all(a < b for a, b in zip(nonzero, nonzero[1:]))


def is_rref(matrix):
    if not is_ref(matrix):
        return False
    for i, c in enumerate(leads(matrix)):
        if c is not None and [row[c] for row in matrix] != [Fraction(int(r == i)) for r in range(len(matrix))]:
            return False
    return True


def form_of(matrix):
    return 'rref' if is_rref(matrix) else 'ref' if is_ref(matrix) else 'none'


def reduction_steps(matrix, last_candidate=False):
    """Gauss-Jordan elimination as a list of elementary operations, and its result.

    With last_candidate the pivot is taken from the lowest row that has one, so
    the operations differ while the reduced matrix cannot.
    """
    rows = [row[:] for row in matrix]
    steps, top = [], 0
    for c in range(len(rows[0])):
        candidates = [i for i in range(top, len(rows)) if rows[i][c]]
        if not candidates:
            continue
        chosen = candidates[-1] if last_candidate else candidates[0]
        todo = []
        if chosen != top:
            todo.append(interchange(top + 1, chosen + 1))
        scale = 1 / rows[chosen][c]
        if scale != 1:
            todo.append(scaling(scale, top + 1))
        for operation in todo:
            rows = apply(rows, operation)
        for i in range(len(rows)):
            if i != top and rows[i][c]:
                todo.append(replacement(-rows[i][c], top + 1, i + 1))
                rows = apply(rows, todo[-1])
        steps += todo
        top += 1
        if top == len(rows):
            break
    return steps, rows


def rank(matrix):
    return sum(any(row) for row in reduction_steps(matrix)[1])


def classification(matrix):
    """The theorem, by ranks: no solution, a unique one, or infinitely many."""
    coefficients = [row[:-1] for row in matrix]
    if rank(coefficients) < rank(matrix):
        return 'none'
    return 'unique' if rank(coefficients) == len(matrix[0]) - 1 else 'infinite'


def param(matrix):
    return ':'.join(','.join(str(entry) for entry in row) for row in matrix)


def from_param(text):
    return [[Fraction(entry) for entry in row.split(',')] for row in text.split(':')]


def notation(operation):
    """The step as the history writes it: r₁ ↔ r₂, (1/3)r₂, −2r₁ + r₃."""
    name = lambda i: 'r' + ''.join(SUBSCRIPTS[int(d)] for d in str(i))
    if operation['kind'] == 'interchange':
        return f"{name(operation['first'])} ↔ {name(operation['second'])}"
    k = operation['k']
    scalar = str(abs(k)) if k.denominator == 1 else f'({abs(k)})'
    scalar = ('−' if k < 0 else '') + scalar
    if operation['kind'] == 'scaling':
        return ('−' if k == -1 else scalar) + name(operation['row'])
    scalar = '' if k == 1 else '−' if k == -1 else scalar
    return f"{scalar}{name(operation['source'])} + {name(operation['target'])}"


# ---------------------------------------------------------------------------
# The worked examples, read from the PreTeXt source.
# ---------------------------------------------------------------------------
def latex_number(text):
    text = re.sub(r'\s+', '', text)
    match = re.fullmatch(r'(-?)\\[td]?frac\{(\d+)\}\{(\d+)\}', text)
    if match:
        return Fraction(int(match[2]), int(match[3])) * (-1 if match[1] else 1)
    return Fraction(int(text))


def latex_operation(text):
    text = re.sub(r'\s+', '', text)
    swap = re.fullmatch(r'r_(\d)\\leftrightarrowr_(\d)', text)
    if swap:
        return interchange(int(swap[1]), int(swap[2]))
    scalar = lambda s: Fraction(1) if s == '' else Fraction(-1) if s == '-' else latex_number(s)
    replace = re.fullmatch(r'(.*?)r_(\d)\+r_(\d)', text)
    if replace:
        return replacement(scalar(replace[1]), int(replace[2]), int(replace[3]))
    scale = re.fullmatch(r'(.*?)r_(\d)', text)
    assert scale, text
    return scaling(scalar(scale[1]), int(scale[2]))


def latex_notation(text):
    """A row operation of the source in the plain form the history records."""
    text = re.sub(r'\\[td]?frac\{(\d+)\}\{(\d+)\}', r'(\1/\2)', re.sub(r'\s+', '', text))
    text = text.replace('\\leftrightarrow', ' ↔ ').replace('+', ' + ').replace('-', '−')
    return re.sub(r'_(\d)', lambda m: SUBSCRIPTS[int(m[1])], text)


def read_example(xmlid):
    """Title, the matrices printed in the solution, and the operations on each arrow."""
    example = etree.parse(str(SOURCE)).xpath(f'//example[@xml:id="{xmlid}"]')[0]
    latex = ' '.join(''.join(md.itertext()) for md in example.find('solution').iter('md'))
    token = re.compile(r'\\begin\{array\}\{c+\|c\}(.*?)\\end\{array\}'
                       r'|\\xrightarrow(?:\[([^\]]*)\])?\{((?:[^{}]|\{[^{}]*\})*)\}', re.S)
    matrices, arrows, labels = [], [], []
    for match in token.finditer(latex):
        if match[1] is not None:
            matrices.append([[latex_number(entry) for entry in row.split('\\amp')]
                             for row in match[1].split('\\\\') if row.strip()])
        else:
            written = [match[3]] + ([match[2]] if match[2] else [])   # above the arrow, then below
            arrows.append([latex_operation(text) for text in written])
            labels.append([latex_notation(text) for text in written])
    assert len(matrices) == len(arrows) + 1 and len(matrices) >= 3, (xmlid, len(matrices), len(arrows))
    # The book's own arithmetic, and this reader, are checked before the page is.
    for before, operations, after in zip(matrices, arrows, matrices[1:]):
        result = before
        for operation in operations:
            result = apply(result, operation)
        assert result == after, (xmlid, operations, result, after)
    for operations, written in zip(arrows, labels):
        assert [notation(operation) for operation in operations] == written, (operations, written)
    return {'id': xmlid, 'title': example.findtext('title'), 'matrices': matrices, 'arrows': arrows, 'labels': labels}


# ---------------------------------------------------------------------------
# Reading and driving the page.
# ---------------------------------------------------------------------------
READ = '''() => {
  const text = id => document.getElementById(id).textContent.replace(/\\s+/g, ' ').trim();
  const rows = Array.from(document.querySelectorAll('#matrix tbody tr'));
  const status = document.getElementById('status');
  return {
    matrix: rows.map(tr => Array.from(tr.querySelectorAll('td')).map(td => td.dataset.value)),
    shown: rows.map(tr => Array.from(tr.querySelectorAll('td')).map(td => td.textContent)),
    names: rows.map(tr => tr.querySelector('th[scope=row] .math').textContent),
    changed: rows.filter(tr => tr.classList.contains('changed')).map(tr => Number(tr.dataset.row)),
    pivots: rows.flatMap(tr => Array.from(tr.querySelectorAll('td'))
      .map((td, c) => td.classList.contains('pivot') ? [Number(tr.dataset.row), c + 1] : null).filter(Boolean)),
    form: document.body.dataset.form,
    steps: Number(document.body.dataset.steps),
    count: text('step-count'),
    note: document.getElementById('form-note').hidden ? null : text('form-note'),
    status: text('status'),
    state: status.dataset.state,
    history: Array.from(document.querySelectorAll('#history-list li')).map(li => ({
      operation: li.dataset.operation,
      text: li.querySelector('.step').textContent,
      tag: li.querySelector('.reached') ? li.querySelector('.reached').textContent : null })),
    empty: !document.getElementById('history-empty').hidden,
    undoOff: document.getElementById('undo').getAttribute('aria-disabled') === 'true',
    resetOff: document.getElementById('reset').getAttribute('aria-disabled') === 'true',
    classify: !document.getElementById('classify').hidden,
    feedback: text('classify-feedback'),
    feedbackState: document.getElementById('classify-feedback').dataset.state || null,
    error: document.getElementById('operation-error').hidden ? null : text('operation-error'),
    focus: document.activeElement ? document.activeElement.id : null,
  };
}'''


def read(page):
    state = page.evaluate(READ)
    state['matrix'] = [[Fraction(value) for value in row] for row in state['matrix']]
    # What a reader sees must be the same numbers: "−4/3 (pivot)" is -4/3.
    seen = [[Fraction(text.replace(' (pivot)', '').replace('−', '-').strip()) for text in row] for row in state['shown']]
    assert seen == state['matrix'], (seen, state['matrix'])
    assert state['names'] == [f'r{i + 1}' for i in range(len(seen))], state['names']
    return state


def choose_kind(page, kind):
    page.locator(f'input[name="operation"][value="{kind}"]').check()


def fill_operation(page, operation, typed=None):
    """Set the form's controls for one operation, without applying it."""
    choose_kind(page, operation['kind'])
    if operation['kind'] == 'interchange':
        page.locator('#swap-first').select_option(index=operation['first'] - 1)
        page.locator('#swap-second').select_option(index=operation['second'] - 1)
        return None
    if operation['kind'] == 'scaling':
        page.locator('#scale-row').select_option(index=operation['row'] - 1)
        box = page.locator('#scale-k')
    else:
        page.locator('#replace-source').select_option(index=operation['source'] - 1)
        page.locator('#replace-target').select_option(index=operation['target'] - 1)
        box = page.locator('#replace-k')
    box.fill(str(operation['k']) if typed is None else typed)
    return box


def perform(page, operation, enter=False, typed=None):
    box = fill_operation(page, operation, typed)
    if enter and box is not None:
        box.press('Enter')
    else:
        page.locator('#operation button[type=submit]').click()


def check_step(page, before, operation, was_form, **how):
    """Apply one operation in the page; compare everything it shows with Python."""
    earlier = read(page)
    perform(page, operation, **how)
    expected = apply(before, operation)
    now = read(page)
    assert now['matrix'] == expected, (operation, now['matrix'], expected)
    assert now['steps'] == earlier['steps'] + 1 == len(now['history'])
    assert now['count'] == f"after {now['steps']} step" + ('' if now['steps'] == 1 else 's'), now['count']
    assert now['history'][-1]['operation'] == notation(operation), (now['history'][-1], notation(operation))
    assert now['history'][:-1] == earlier['history']
    assert not now['undoOff'] and not now['resetOff'] and not now['empty'] and now['error'] is None
    assert now['changed'] == [i + 1 for i, (a, b) in enumerate(zip(before, expected)) if a != b], now['changed']
    assert f"Step {now['steps']}:" in now['status'], now['status']
    for i in now['changed']:      # a screen reader hears each new row
        assert f"Row {i} is now {', '.join(str(entry).replace('-', '−') for entry in expected[i - 1])}." in now['status'], now['status']
    form = form_of(expected)
    assert now['form'] == form, (expected, now['form'], form)
    assert now['classify'] == (form != 'none')
    assert now['note'] == {'none': None, 'ref': 'row-echelon form', 'rref': 'reduced row-echelon form'}[form]
    marked = [[i + 1, c + 1] for i, c in enumerate(leads(expected)) if c is not None] if form != 'none' else []
    assert now['pivots'] == marked, (expected, now['pivots'], marked)
    # Announcements: said once, when the form is reached, and unsaid when it is lost.
    reached = 'rref' if form == 'rref' and was_form != 'rref' else 'ref' if form == 'ref' and was_form == 'none' else None
    assert now['history'][-1]['tag'] == {None: None, 'ref': 'REF', 'rref': 'RREF'}[reached], now['history'][-1]
    assert ('now in reduced row-echelon form' in now['status']) == (reached == 'rref'), now['status']
    assert ('now in row-echelon form' in now['status']) == (reached == 'ref'), now['status']
    assert ('pivots are marked' in now['status']) == bool(reached)
    assert ('no longer in row-echelon form' in now['status']) == (was_form != 'none' and form == 'none')
    assert ('no longer reduced' in now['status']) == (was_form == 'rref' and form == 'ref')
    if expected == before:
        assert 'did not change the matrix' in now['status']
    return expected, form


def drive(page, start, operations, **how):
    """Apply a list of operations, checking each; returns every matrix passed through."""
    matrices, form = [start], form_of(start)
    for operation in operations:
        matrix, form = check_step(page, matrices[-1], operation, form, **how)
        matrices.append(matrix)
    return matrices


def open_widget(page, base, query=''):
    page.goto(base + WIDGET + query, wait_until='networkidle')
    page.wait_for_function('Boolean(window.RowReductionStepper) && document.documentElement.classList.contains("js-ready")')
    page.evaluate('document.fonts.ready')


def choose_system(page, xmlid, expected):
    if page.locator('#system').input_value() == xmlid and read(page)['steps']:
        page.locator('#reset').click()
    page.locator('#system').select_option(xmlid)
    state = read(page)
    assert state['matrix'] == expected and state['steps'] == 0 and state['empty'], state
    assert state['undoOff'] and state['resetOff'] and state['count'] == 'at the start'
    return state


def fits(page):
    return page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')


def check_classification(page, matrix):
    """Every answer is tried: the right one is confirmed, the others corrected."""
    right = classification(matrix)
    conclusion = {'none': 'it has no solution', 'unique': 'has a unique solution', 'infinite': 'has infinitely many solutions'}
    assert page.locator('label[for="answer"]').inner_text().startswith('By the Existence and Uniqueness theorem')
    page.locator('#answer').select_option('')
    page.locator('#classify button[type=submit]').click()
    state = read(page)
    assert state['feedbackState'] == 'prompt' and state['focus'] == 'answer', state
    for answer in ('none', 'unique', 'infinite'):
        page.locator('#answer').select_option(answer)
        assert read(page)['feedback'] == ''
        page.locator('#classify button[type=submit]').click()
        state = read(page)
        assert state['feedback'].startswith('Correct.' if answer == right else 'Not quite.'), (answer, right, state['feedback'])
        assert state['feedbackState'] == ('correct' if answer == right else 'incorrect')
        assert conclusion[right] in state['feedback'], (right, state['feedback'])
        assert sum(text in state['feedback'] for text in conclusion.values()) == 1, state['feedback']
    return right


# ---------------------------------------------------------------------------
# The checks.
# ---------------------------------------------------------------------------
def check_presets_match_source(page, examples):
    """The menu, the script's presets and the no-JavaScript text all carry the book's matrices."""
    presets = page.evaluate('window.RowReductionStepper.PRESETS.map(p => ({source: p.source, title: p.title, mat: p.mat}))')
    assert [preset['source'] for preset in presets] == list(EXAMPLES), presets
    options = page.locator('#system option').evaluate_all('options => options.map(o => [o.value, o.textContent])')
    assert options == [[e['id'], e['title']] for e in examples] + [['custom', 'Enter your own']], options
    for preset, example in zip(presets, examples):
        assert preset['title'] == example['title'], (preset, example['title'])
        assert from_param(preset['mat']) == example['matrices'][0], (preset, example['matrices'][0])


def check_book_examples(page, examples, enter):
    """Replay each worked example with the book's own operations, arrow by arrow."""
    for example in examples:
        start = example['matrices'][0]
        state = choose_system(page, example['id'], start)
        assert example['title'] in state['status'], state['status']
        assert state['form'] == 'none' and not state['classify'] and not state['pivots']
        matrix, form = start, 'none'
        for operations, printed in zip(example['arrows'], example['matrices'][1:]):
            for operation in operations:
                matrix, form = check_step(page, matrix, operation, form, enter=enter)
            assert read(page)['matrix'] == printed, (example['id'], printed)
            assert fits(page)
        history = read(page)['history']
        written = [label for labels in example['labels'] for label in labels]
        assert [item['operation'] for item in history] == written, (history, written)
        # On the page a fraction is stacked and a subscript is a real one; the text is the same.
        for item in history:
            plain = item['operation'].translate(str.maketrans(SUBSCRIPTS, '0123456789')).replace('(', '').replace(')', '')
            assert item['text'] == plain, (item, plain)
        assert page.locator('#history-list .step sub').count() >= len(history)
        assert page.locator('#history-list .step i').count() >= len(history)
        assert page.locator('#history-list .fraction').count() == sum('/' in item['operation'] for item in history)

        final = example['matrices'][-1]
        reduced = reduction_steps(start)[1]
        assert is_ref(final) and read(page)['form'] == form_of(final)
        assert check_classification(page, final) == classification(start)
        if is_rref(final):
            # The reduced row-echelon form printed in the book, reached by the book's steps.
            assert final == reduced and 'now in reduced row-echelon form' in read(page)['status']
        else:
            # The book stops this example at a row-echelon form; go on to the reduced one.
            assert read(page)['form'] == 'ref' and 'RREF' not in [item['tag'] for item in history]
            assert drive(page, final, reduction_steps(final)[0], enter=enter)[-1] == reduced
        assert read(page)['form'] == 'rref' and read(page)['matrix'] == reduced
        assert [item['tag'] for item in read(page)['history']].count('RREF') == 1
        assert fits(page)

        # Another order of operations ends at the same reduced matrix (uniqueness of the RREF).
        page.locator('#reset').click()
        state = read(page)
        assert state['matrix'] == start and state['steps'] == 0 and state['feedback'] == '' and state['empty']
        other, result = reduction_steps(start, last_candidate=True)
        assert result == reduced and [notation(o) for o in other] != written
        assert drive(page, start, other, enter=enter)[-1] == reduced
        assert read(page)['form'] == 'rref'


def check_arithmetic(page, base):
    """Random matrices and operations: the page's arithmetic against Fraction's."""
    rng = random.Random(53)
    number = lambda: Fraction(rng.randint(-9, 9), rng.choice([1, 1, 1, 2, 3, 4, 5, 7]))
    cases = []
    for _ in range(400):
        rows, columns = rng.randint(1, 4), rng.randint(2, 6)
        matrix = [[number() for _ in range(columns)] for _ in range(rows)]
        kind = rng.choice(['interchange', 'scaling', 'replacement'] if rows > 1 else ['scaling'])
        if kind == 'interchange':
            operation = interchange(*rng.sample(range(1, rows + 1), 2))
        elif kind == 'scaling':
            operation = scaling(number() or Fraction(5, 3), rng.randint(1, rows))
        else:
            operation = replacement(number(), *rng.sample(range(1, rows + 1), 2))
        cases.append((matrix, operation))
    payload = [[param(matrix), {key: (str(value) if key == 'k' else value) for key, value in operation.items()}]
               for matrix, operation in cases]
    results = page.evaluate('''cases => cases.map(([text, o]) => {
        const R = window.RowReductionStepper, matrix = R.parseMatrix(text).matrix;
        const k = o.k === undefined ? null : R.parseNumber(o.k).value;
        const operation = o.kind === 'interchange' ? {type: o.kind, first: o.first - 1, second: o.second - 1}
          : o.kind === 'scaling' ? {type: o.kind, row: o.row - 1, k}
          : {type: o.kind, k, source: o.source - 1, target: o.target - 1};
        const after = R.applyOperation(matrix, operation);
        return [R.matrixParam(after), R.matrixParam(matrix), R.operationText(operation), R.isRowEchelon(after), R.isReducedRowEchelon(after)];
    })''', payload)
    for (matrix, operation), (after, untouched, text, ref, rref) in zip(cases, results):
        expected = apply(matrix, operation)
        assert from_param(after) == expected, (matrix, operation, after)
        assert untouched == param(matrix) and text == notation(operation), (text, notation(operation))
        assert (ref, rref) == (is_ref(expected), is_rref(expected))
    # Long chains keep exact fractions however large they grow; the same chains go through the page itself.
    for trial in range(3):
        rows, columns = rng.randint(2, 4), rng.randint(3, 6)
        start = [[number() for _ in range(columns)] for _ in range(rows)]
        operations = []
        for _ in range(9):
            kind = rng.choice(['interchange', 'scaling', 'replacement', 'replacement'])
            if kind == 'interchange':
                operations.append(interchange(*rng.sample(range(1, rows + 1), 2)))
            elif kind == 'scaling':
                operations.append(scaling(number() or Fraction(-7, 4), rng.randint(1, rows)))
            else:
                operations.append(replacement(number(), *rng.sample(range(1, rows + 1), 2)))
        open_widget(page, base, '?mat=' + param(start))
        state = read(page)
        assert state['matrix'] == start and 'from the link' in state['status'], state['status']
        assert page.locator('#system').input_value() == 'custom'
        matrices = drive(page, start, operations, enter=bool(trial % 2))
        # Then on to the reduced row-echelon form, which must be the one Python finds from the start.
        finish, reduced = reduction_steps(matrices[-1])
        assert drive(page, matrices[-1], finish)[-1] == reduced == reduction_steps(start)[1]
        assert fits(page)
    return len(cases)


def check_parameters(page, base):
    """Systems with up to three parameters: exact algebra, assumptions, and classifying for chosen values."""
    # The algebra: entries in lowest terms, steps that divide by an expression record what they assume.
    result = page.evaluate('''() => {
        const R = window.RowReductionStepper;
        const letters = ['a', 'b', 'c'], value = (text) => R.parseNumber(text, letters).value;
        const texts = ['(a^2-4)/(2a-4)', '(a-b)^3/(b-a)', '(ab+ac)/(b^2-c^2)', '(hk-6)/(k-2)*(k-2)/(hk-6)', '2a-a-a', '(a^2+b^2-c^2)/2'];
        const parsed = texts.map((t) => R.numberText(R.parseNumber(t, ['a', 'b', 'c', 'h', 'k'].filter((l) => t.includes(l))).value));
        const matrix = R.parseMatrix('2,3,a,b:0,-1,2,c:1,3,-2,1').matrix;
        const ops = [{ type: 'interchange', first: 0, second: 2 }, { type: 'replacement', k: value('-2'), source: 0, target: 2 },
          { type: 'scaling', row: 1, k: value('-1') }, { type: 'replacement', k: value('3'), source: 1, target: 2 }];
        let m = matrix;
        ops.forEach((o) => { m = R.applyOperation(m, o); });
        const ref = R.matrixParam(m), refForm = R.isRowEchelon(m), pivotsAssume = R.pivotConditions(m).map((c) => c.text);
        const scale = { type: 'scaling', row: 2, k: value('1/(a-2)') };
        const after = R.applyOperation(m, scale);
        return { parsed, letters: R.parametersOf(matrix), ref, refForm, pivotsAssume, after: R.matrixParam(after),
                 rref: R.isReducedRowEchelon(after), assumes: R.conditionsOf(scale).map((c) => c.text),
                 replaceAssumes: R.conditionsOf({ type: 'replacement', k: value('b/(a+c)'), source: 0, target: 1 }).map((c) => c.text),
                 cancelled: R.conditionsOf({ type: 'scaling', row: 0, k: value('(a-2)/(2*(a-2))') }).map((c) => c.text),
                 typedEntry: R.definedWhere(R.parseMatrix('1,(a-2)/(a-2):0,a').matrix).map((c) => c.text),
                 tooMany: R.parseMatrix('a,b:c,d').error, foreign: R.numberProblem(R.parseNumber('q', letters), 'q') };
    }''')
    assert result['parsed'] == ['(a+2)/2', '-a^2+2a*b-b^2', 'a/(b-c)', '1', '0', '(a^2+b^2-c^2)/2'], result['parsed']
    assert result['letters'] == ['a', 'b', 'c']
    assert result['ref'] == '1,3,-2,1:0,1,-2,-c:0,0,a-2,b-3c-2' and result['refForm'], result['ref']
    assert result['pivotsAssume'] == ['a ≠ 2'] and result['assumes'] == ['a ≠ 2'], result
    assert result['after'] == '1,3,-2,1:0,1,-2,-c:0,0,1,(b-3c-2)/(a-2)' and not result['rref'], result['after']
    assert result['replaceAssumes'] == ['a + c ≠ 0'], result['replaceAssumes']
    # A divisor that was typed keeps its restriction after it cancels: (a-2)/(2(a-2)) is 1/2 only for a ≠ 2.
    assert result['cancelled'] == ['a ≠ 2'] and result['typedEntry'] == ['a ≠ 2'], result
    assert 'at most 3 parameters' in result['tooMany'] and 'no parameter q' in result['foreign'], result
    # On the page: classify for chosen values, checked against the starting system with those values.
    open_widget(page, base, '?mat=1,3,-2,1:0,1,-2,-c:0,0,a-2,b-3c-2')
    assert page.locator('#parameter-values').is_visible() and page.locator('#value-a').is_visible()
    assert 'a ≠ 2' in page.locator('#parameter-note').text_content()
    for values, answer in (((2, 8, 2), 'infinite'), ((2, 0, 0), 'none'), ((5, 0, 0), 'unique')):
        for letter, number in zip('abc', values):
            page.locator(f'#value-{letter}').fill(str(number))
        page.locator('#answer').select_option(answer)
        page.locator('#classify button[type="submit"]').click()
        feedback = page.locator('#classify-feedback').text_content()
        assert feedback.startswith('Correct.'), (values, feedback)
        assert ('assume' in feedback) == (values[0] == 2), feedback
        # No step divided by anything here: at a = 2 the pivot only moves, and the matrix still holds.
        assert 'Careful' not in feedback and ('still holds' in feedback) == (values[0] == 2), feedback
    # Edit your matrix, then Use this matrix, changes nothing: the boxes keep the parser's notation
    # (1/(2a), never 1/2a, which reads as a/2; a^2, never a²) and what was typed, with its divisors.
    open_widget(page, base, '?mat=1/(2a),1,a^2:0,(a-2)/(a-2),3')
    shown_before = page.evaluate("Array.from(document.querySelectorAll('#matrix td')).map(td => td.dataset.value)")
    assert shown_before == ['1/(2a)', '1', 'a^2', '0', '1', '3'], shown_before
    note = page.locator('#parameter-note').text_content()
    assert 'defined only for a ≠ 0 and a ≠ 2' in note and 'assume a ≠ 0' in note, note
    page.locator('#edit-custom').click()
    boxes = page.locator('#custom-grid input').evaluate_all('inputs => inputs.map(i => i.value)')
    assert boxes == ['1/(2a)', '1', 'a^2', '0', '(a-2)/(a-2)', '3'], boxes
    page.locator('#custom-form button[type=submit]').click()
    assert page.evaluate("Array.from(document.querySelectorAll('#matrix td')).map(td => td.dataset.value)") == shown_before
    assert page.locator('#parameter-note').text_content() == note
    page.locator('#value-a').fill('0')
    page.locator('#answer').select_option('none')
    page.locator('#classify button[type="submit"]').click()
    assert 'not defined there' in page.locator('#classify-feedback').text_content()
    # Four parameters, or a square root, are refused with the reason shown in the form itself, in the pop-up too.
    open_widget(page, base, '?mode=custom')
    page.locator('#custom-rows').select_option('2')
    page.locator('#custom-cols').select_option('3')
    for index, text in enumerate(['a', 'b', '1', 'c', 'd', '2']):
        page.locator('#custom-grid input').nth(index).fill(text)
    page.locator('#custom-form button[type=submit]').click()
    assert page.locator('#custom-errors').is_visible() and 'at most 3 parameters' in page.locator('#custom-errors').text_content()
    for index, text in enumerate(['1', 'sqrt(2)', '1', '0', '1', '2']):
        page.locator('#custom-grid input').nth(index).fill(text)
    page.locator('#custom-form button[type=submit]').click()
    errors = page.locator('#custom-errors').text_content()
    assert 'square roots' in errors and 'at most 3 parameters' not in errors, errors
    # Each box is read on its own: p in one box and i in the next are two parameters, in either order, not pi.
    page.locator('#custom-rows').select_option('1')
    page.locator('#custom-cols').select_option('2')
    for entries in (('p', 'i'), ('i', 'p')):
        if page.locator('#edit-custom').is_visible():
            page.locator('#edit-custom').click()
        for index, text in enumerate(entries):
            page.locator('#custom-grid input').nth(index).fill(text)
        page.locator('#custom-form button[type=submit]').click()
        assert page.locator('#custom-errors').is_hidden(), (entries, page.locator('#custom-errors').text_content())
        assert page.evaluate("Array.from(document.querySelectorAll('#matrix td')).map(td => td.dataset.value)") == list(entries)
        assert page.locator('#value-i').count() == 1 and page.locator('#value-p').count() == 1, entries
    # The same in a link, where p ends one row and i starts the next.
    open_widget(page, base, '?mat=1,p:i,2')
    assert page.evaluate("Array.from(document.querySelectorAll('#matrix td')).map(td => td.dataset.value)") == ['1', 'p', 'i', '2']
    # A product keeps its * in the machine text, so that it reads back: l*n, a*b*s and c*o*s are not ln, abs and cos.
    products = page.evaluate('''() => {
        const R = window.RowReductionStepper;
        return ['l*n,1', 'a*b*s,2', '2c*o*s-c,(c*o+1)/(s-3)'].map((text) => {
            const written = R.matrixParam(R.parseMatrix(text).matrix), back = R.parseMatrix(written);
            return [written, back.matrix ? R.matrixParam(back.matrix) : back.error];
        });
    }''')
    assert products == [['l*n,1'] * 2, ['a*b*s,2'] * 2, ['2c*o*s-c,(c*o+1)/(s-3)'] * 2], products
    # [a | 1], then [1 | 1], then [a | 1] again: the box for a comes back.
    open_widget(page, base, '?mode=custom')
    page.locator('#custom-rows').select_option('1')
    page.locator('#custom-cols').select_option('2')
    for entries in (('a', '1'), ('1', '1'), ('a', '1')):
        if page.locator('#edit-custom').is_visible():
            page.locator('#edit-custom').click()
        for index, text in enumerate(entries):
            page.locator('#custom-grid input').nth(index).fill(text)
        page.locator('#custom-form button[type=submit]').click()
        assert page.locator('#value-a').count() == (1 if 'a' in entries else 0), entries
    page.locator('#value-a').fill('0')
    page.locator('#answer').select_option('none')
    page.locator('#classify button[type="submit"]').click()
    assert page.locator('#classify-feedback').text_content().startswith('Correct.')
    open_widget(page, base, '?mat=1,3,-2,1:0,1,-2,-c:0,0,a-2,b-3c-2')
    page.locator('#answer').select_option('unique')
    page.locator('#value-a').fill('x')
    page.locator('#classify button[type="submit"]').click()
    assert 'Type a number for a' in page.locator('#classify-feedback').text_content()


def check_form_detection(page, base):
    """Row-echelon and reduced row-echelon form, on every small matrix and on the page."""
    matrices = [[list(entries[:3]), list(entries[3:])] for entries in product((0, 1, 2), repeat=6)]
    matrices += [[list(entries[i:i + 3]) for i in (0, 3, 6)] for entries in product((0, 1), repeat=9)]
    matrices += [[[0, 0, 0, 0], [0, 1, 2, 3]], [[1, 2, 3, 4], [0, 0, 0, 0], [0, 0, 1, 2]],
                 [[0, 2, 1, 0, 5], [0, 0, 0, 3, 1], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
                 [[0, 1, 4, 0, 0, 2], [0, 0, 0, 1, 0, 7], [0, 0, 0, 0, 1, 3], [0, 0, 0, 0, 0, 0]]]
    answers = page.evaluate('''texts => texts.map(text => {
        const R = window.RowReductionStepper, matrix = R.parseMatrix(text).matrix;
        return [R.isRowEchelon(matrix), R.isReducedRowEchelon(matrix),
                R.pivots(matrix).map(p => [p.row, p.column]), R.pivotColumns(matrix), R.classify(matrix).kind];
    })''', [param(matrix) for matrix in matrices])
    in_ref = 0
    for matrix, (ref, rref, pivots, columns, kind) in zip(matrices, answers):
        exact = [[Fraction(entry) for entry in row] for row in matrix]
        assert (ref, rref) == (is_ref(exact), is_rref(exact)), matrix
        reduced = reduction_steps(exact)[1]
        assert columns == [c for c in leads(reduced) if c is not None], matrix
        if ref:
            in_ref += 1
            assert pivots == [[i, c] for i, c in enumerate(leads(exact)) if c is not None], matrix
            assert kind == classification(exact), (matrix, kind)
    assert in_ref > 100
    # On the page: a matrix that arrives in echelon form is recognised at once.
    for text, form in (('1,2,3:0,0,4', 'ref'), ('2,1,0,5:0,0,3,1', 'ref'), ('1,2,0,5:0,0,1,1:0,0,0,0', 'rref'),
                       ('0,1,0:0,0,1', 'rref'), ('0,0,0:0,0,0', 'rref'), ('0,0,0:1,2,3', 'none'),
                       ('1,2,3:1,0,4', 'none'), ('1,2,3:0,1,4:0,2,0', 'none'), ('3,6', 'ref'), ('1,6', 'rref')):
        open_widget(page, base, '?mat=' + text)
        state, matrix = read(page), from_param(text)
        assert state['form'] == form == form_of(matrix), (text, state['form'])
        assert state['classify'] == (form != 'none') and (state['note'] is None) == (form == 'none')
        assert state['pivots'] == ([[i + 1, c + 1] for i, c in enumerate(leads(matrix)) if c is not None] if form != 'none' else [])
        assert ('is in ' + ('reduced ' if form == 'rref' else '') + 'row-echelon form' in state['status']) == (form != 'none'), state['status']
        if form != 'none':
            check_classification(page, matrix)
            assert page.locator('#matrix td.pivot .visually-hidden').count() == len(state['pivots'])
        # A single row leaves only Scaling to choose.
        assert page.locator('input[name="operation"][value="interchange"]').is_disabled() == (len(matrix) == 1)
    return len(matrices)


def check_lost_zero(page, base, examples):
    """Undoing one's own zero in a pivot column is pointed out, gently, and allowed."""
    start = examples[0]['matrices'][0]
    choose_system(page, EXAMPLES[0], start)
    made = drive(page, start, [replacement(-2, 1, 2)])[-1]
    assert made[1][0] == 0 and read(page)['state'] == 'info'
    lost = drive(page, made, [replacement(1, 1, 2)])[-1]
    state = read(page)
    assert lost[1][0] != 0 and state['matrix'] == lost and state['steps'] == 2
    assert state['state'] == 'warning' and 'row 2, column 1, where you had made a zero' in state['status'], state['status']
    assert 'That is allowed' in state['status']
    # A zero the book's matrix already had is not one the student made.
    page.locator('#reset').click()
    drive(page, start, [replacement(1, 1, 3)])
    assert read(page)['state'] == 'info' and 'had made' not in read(page)['status']
    # The record of a made zero moves with its row in an interchange.
    page.locator('#reset').click()
    moved = drive(page, start, [replacement(-2, 1, 2), interchange(2, 3)])[-1]
    drive(page, moved, [replacement(Fraction(1, 2), 1, 3)])
    assert 'row 3, column 1, where you had made a zero' in read(page)['status']
    # Only pivot columns count: here column 2 is not one, column 1 is.
    open_widget(page, base, '?mat=1,1,1,1:1,1,2,2')
    start = from_param('1,1,1,1:1,1,2,2')
    made = drive(page, start, [replacement(-1, 1, 2)])[-1]
    assert made[1][:2] == [0, 0]
    drive(page, made, [replacement(1, 1, 2)])
    assert 'row 2, column 1, where you had made a zero' in read(page)['status'], read(page)['status']
    assert 'columns' not in read(page)['status']


def check_undo_reset(page, examples):
    start = examples[2]['matrices'][0]
    choose_system(page, EXAMPLES[2], start)
    # With nothing to undo the two buttons are marked aria-disabled, stay in the
    # tab order, and answer with a message (force: Playwright will not click them).
    page.locator('#undo').click(force=True)
    state = read(page)
    assert state['status'] == 'There is no step to undo.' and state['matrix'] == start and state['steps'] == 0
    page.locator('#reset').click(force=True)
    assert read(page)['status'] == 'The matrix is already the starting matrix.'
    operations = [operation for arrow in examples[2]['arrows'] for operation in arrow]
    matrices = drive(page, start, operations)
    page.locator('#answer').select_option('none')
    page.locator('#classify button[type=submit]').click()
    assert read(page)['feedback']
    for remaining in range(len(operations) - 1, -1, -1):
        page.locator('#undo').click()
        state = read(page)
        assert state['matrix'] == matrices[remaining] and state['steps'] == remaining == len(state['history'])
        assert state['form'] == form_of(matrices[remaining]) and state['classify'] == (state['form'] != 'none')
        assert state['status'].startswith(f'Undid step {remaining + 1}, {notation(operations[remaining]).translate(str.maketrans(SUBSCRIPTS, "0123456789")).replace("(", "").replace(")", "")}'), state['status']
        assert state['undoOff'] == (remaining == 0) and not state['changed']
        assert state['focus'] == 'undo'
    assert read(page)['empty'] and read(page)['count'] == 'at the start'
    # A redone step after undoing replaces the undone ones.
    redo = drive(page, start, operations[:3])
    page.locator('#undo').click()
    again = drive(page, redo[2], [scaling(Fraction(-2, 3), 2)])
    assert [item['operation'] for item in read(page)['history']] == [notation(o) for o in operations[:2]] + ['−(2/3)r₂']
    page.locator('#reset').click()
    state = read(page)
    assert state['matrix'] == start and state['steps'] == 0 and state['empty'] and state['undoOff'] and state['resetOff']
    assert state['form'] == 'none' and not state['classify'] and state['feedback'] == '' and not state['pivots']
    assert 'Back to the starting matrix' in state['status'] and state['focus'] == 'reset'
    assert page.locator('#answer').input_value() == '' and again[-1] != start


def check_rejections(page, examples):
    """Scalars: nonzero for scaling, integers and fractions only; rows: two different ones."""
    start = examples[0]['matrices'][0]
    choose_system(page, EXAMPLES[0], start)

    def refused(operation, typed, control, phrase):
        perform(page, operation, typed=typed)
        state = read(page)
        assert state['matrix'] == start and state['steps'] == 0, (typed, state['matrix'])
        assert state['state'] == 'error' and phrase in state['status'] and state['error'] == state['status'], (typed, state)
        assert state['focus'] == control and page.locator('#' + control).get_attribute('aria-invalid') == 'true'
        assert 'operation-error' in page.locator('#' + control).get_attribute('aria-describedby')

    refused(scaling(1, 2), '0', 'scale-k', 'Scaling needs a nonzero k')
    refused(scaling(1, 2), '0/5', 'scale-k', 'Scaling needs a nonzero k')
    refused(scaling(1, 2), '', 'scale-k', 'Type an integer or a fraction')
    refused(scaling(1, 2), '0.5', 'scale-k', 'write 1/2 instead of 0.5')
    refused(scaling(1, 2), '-1.25', 'scale-k', 'write −5/4 instead of -1.25')
    refused(scaling(1, 2), '1/0', 'scale-k', 'denominator 0')
    refused(scaling(1, 2), 'two', 'scale-k', 'Write an integer or a fraction')
    refused(scaling(1, 2), '1e3', 'scale-k', 'Write an integer or a fraction')
    refused(scaling(1, 2), '2/3/4', 'scale-k', 'Write an integer or a fraction')
    refused(scaling(1, 2), '9' * 13, 'scale-k', 'at most 12 digits')
    refused(replacement(1, 1, 2), 'x', 'replace-k', 'Write an integer or a fraction')
    refused(replacement(1, 2, 2), '3', 'replace-target', 'to a different row')
    refused(interchange(3, 3), None, 'swap-second', 'two different rows')
    # Correcting the entry clears the error, and the step goes through.
    page.locator('#swap-second').select_option(index=0)
    assert read(page)['error'] is None and page.locator('#swap-second').get_attribute('aria-invalid') is None
    page.locator('#operation button[type=submit]').click()
    assert read(page)['matrix'] == apply(start, interchange(3, 1)) and read(page)['history'][0]['operation'] == 'r₃ ↔ r₁'
    page.locator('#reset').click()
    # Accepted spellings of a fraction; 6/4 is reduced, and 0 is a legitimate multiple.
    matrix = start
    for typed, operation in ((' −2/3 ', scaling(Fraction(-2, 3), 2)), ('+3', scaling(3, 1)), ('6/4', replacement(Fraction(3, 2), 1, 3)),
                             ('- 1 / 2', replacement(Fraction(-1, 2), 2, 1)), ('0', replacement(0, 1, 2)), ('1', scaling(1, 3))):
        perform(page, operation, typed=typed, enter=True)
        matrix = apply(matrix, operation)
        state = read(page)
        assert state['matrix'] == matrix and state['history'][-1]['operation'] == notation(operation), (typed, state['history'][-1])
    assert [item['operation'] for item in read(page)['history']][-2:] == ['0r₁ + r₂', '1r₃']
    assert 'did not change the matrix' in read(page)['status']


def check_own_matrix(page, base):
    """Enter your own: up to 4 rows and 6 columns, integers or fractions."""
    open_widget(page, base)
    before = read(page)['matrix']
    page.locator('#system').select_option('custom')
    assert page.locator('#custom-form').is_visible() and read(page)['matrix'] == before
    assert page.locator('#custom-rows option').all_inner_texts() == ['1', '2', '3', '4']
    assert page.locator('#custom-cols option').all_inner_texts() == ['2', '3', '4', '5', '6']
    # The form starts from the matrix on the page, and resizing keeps the constants last.
    typed = page.locator('#custom-grid input').evaluate_all('inputs => inputs.map(i => i.value)')
    assert [Fraction(value.replace('−', '-')) for value in typed] == [entry for row in before for entry in row]
    page.locator('#custom-rows').select_option('4')
    page.locator('#custom-cols').select_option('6')
    inputs = page.locator('#custom-grid input')
    assert inputs.count() == 24
    values = inputs.evaluate_all('inputs => inputs.map(i => i.value.replace("−", "-"))')
    assert [values[6 * i + 5] for i in range(3)] == [str(row[-1]) for row in before], values
    for i in range(4):
        for c in range(6):
            name = f'Row {i + 1}, constant' if c == 5 else f'Row {i + 1}, column {c + 1}'
            assert page.get_by_label(name, exact=True).count() == 1, name
    matrix = [[Fraction(2), Fraction(-1, 2), Fraction(0), Fraction(3), Fraction(1), Fraction(5, 3)],
              [Fraction(4), Fraction(-1), Fraction(0), Fraction(6), Fraction(7, 2), Fraction(0)],
              [Fraction(0), Fraction(0), Fraction(0), Fraction(-2, 3), Fraction(1), Fraction(1)],
              [Fraction(1), Fraction(1, 4), Fraction(0), Fraction(0), Fraction(0), Fraction(-9)]]
    for index, entry in enumerate(entry for row in matrix for entry in row):
        inputs.nth(index).fill(str(entry))
    inputs.nth(7).fill('1.5')
    inputs.nth(20).fill('')
    page.locator('#custom-form button[type=submit]').click()
    state = read(page)
    assert state['matrix'] == before and state['state'] == 'error' and '2 entries' in state['status']
    assert inputs.nth(7).get_attribute('aria-invalid') == 'true' and inputs.nth(20).get_attribute('aria-invalid') == 'true'
    assert inputs.nth(7).evaluate('input => input === document.activeElement')
    errors = page.locator('#custom-errors li').all_inner_texts()
    assert len(errors) == 2 and 'Row 2, column 2: ' in errors[0] and 'write 3/2 instead of 1.5' in errors[0], errors
    assert fits(page)
    inputs.nth(7).fill('-1')
    inputs.nth(20).fill('0')
    inputs.nth(23).press('Enter')
    state = read(page)
    assert state['matrix'] == matrix and state['steps'] == 0 and '4 × 6 augmented matrix is loaded' in state['status']
    assert page.locator('#custom-form').is_hidden() and state['focus'] == 'edit-custom'
    assert page.locator('#matrix tbody tr').count() == 4 and page.locator('#matrix thead th[scope=col]').count() == 7
    assert page.locator('#swap-first option').count() == 4
    steps, reduced = reduction_steps(matrix)
    assert drive(page, matrix, steps)[-1] == reduced
    assert check_classification(page, reduced) == classification(matrix) == 'infinite'
    assert fits(page)
    # The form reopens with the matrix that was entered.
    page.locator('#edit-custom').click()
    assert page.locator('#custom-form').is_visible()
    assert page.locator('#custom-grid input').first.evaluate('input => input === document.activeElement')
    # Links: ?mat= with rows separated by colons and entries by commas.
    for text in ('1,2:3,4', '1/2,-3,4:0,5/7,-1', '7,0,0,0,0,1'):
        open_widget(page, base, '?mat=' + text)
        assert read(page)['matrix'] == from_param(text) and page.locator('#edit-custom').is_visible()
    first = from_param(page.evaluate('window.RowReductionStepper.PRESETS[0].mat'))
    for text, reason in (('1,2:3', 'same number of entries'), ('1:2', '2 to 6 columns'), ('1,2,3,4,5,6,7', '2 to 6 columns'),
                         ('1,2:1,2:1,2:1,2:1,2', 'at most 4 rows'), ('1,x)', 'Row 1, entry 2'), ('1,0.5', 'write 1/2'), ('', 'Row 1, entry 1')):
        open_widget(page, base, '?mat=' + text)
        state = read(page)
        assert state['matrix'] == first and state['state'] == 'error', (text, state['status'])
        assert 'could not be read' in state['status'] and reason in state['status'], (text, state['status'])
        assert page.locator('#system').input_value() == EXAMPLES[0]


def check_keyboard(page, base, example):
    """The unique-solution example from start to reduced form with the keyboard alone."""
    open_widget(page, base)
    page.locator('body').click(position={'x': 2, 'y': 2})

    def focused():
        return page.evaluate('''() => {
            const e = document.activeElement;
            return e.id || (e.name ? e.name + ':' + e.value : e.tagName + ':' + e.textContent.trim());
        }''')

    def tab_to(target, back=False):
        for _ in range(40):
            if focused() == target:
                return
            page.keyboard.press('Shift+Tab' if back else 'Tab')
        raise AssertionError(f'{target} not reached with Tab; focus is on {focused()}')

    def outlined():
        return page.evaluate('''() => {
            const e = document.activeElement;
            const shown = e.name === 'operation' ? e.nextElementSibling : e;
            return e.matches(':focus-visible') && getComputedStyle(shown).outlineStyle !== 'none'
                && parseFloat(getComputedStyle(shown).outlineWidth) >= 2;
        }''')

    # Tab order follows the page: system, undo and reset, the whole process, the operation, its fields, Apply.
    order = []
    for _ in range(8):
        page.keyboard.press('Tab')
        order.append(focused())
        assert outlined(), order
    assert order == ['system', 'undo', 'reset', 'show-process', 'operation:interchange', 'swap-first', 'swap-second', 'BUTTON:Apply'], order

    def press_operation(operation):
        tab_to('operation:' + page.evaluate('document.querySelector(\'input[name="operation"]:checked\').value'), back=True)
        kinds = ['interchange', 'scaling', 'replacement']
        here = kinds.index(focused().split(':')[1])
        there = kinds.index(operation['kind'])
        for _ in range(abs(there - here)):
            page.keyboard.press('ArrowRight' if there > here else 'ArrowLeft')   # arrow keys move a radio group
        assert focused() == 'operation:' + operation['kind']

        def pick(select, row):
            tab_to(select)
            page.keyboard.type(str(row))       # typing a row's number picks it in a native select
            assert page.locator('#' + select).input_value() == str(row - 1)

        if operation['kind'] == 'interchange':
            pick('swap-first', operation['first'])
            pick('swap-second', operation['second'])
            tab_to('BUTTON:Apply')
            page.keyboard.press('Enter')
        elif operation['kind'] == 'scaling':
            pick('scale-row', operation['row'])
            tab_to('scale-k')
            page.keyboard.press('Control+a')
            page.keyboard.type(str(operation['k']))
            page.keyboard.press('Enter')
        else:
            tab_to('replace-k')
            page.keyboard.press('Control+a')
            page.keyboard.type(str(operation['k']))
            pick('replace-source', operation['source'])
            pick('replace-target', operation['target'])
            tab_to('BUTTON:Apply')
            page.keyboard.press('Space')

    matrix = example['matrices'][0]
    announced = [read(page)['status']]
    for operation in [operation for arrow in example['arrows'] for operation in arrow]:
        press_operation(operation)
        matrix = apply(matrix, operation)
        state = read(page)
        assert state['matrix'] == matrix, (operation, state['matrix'])
        assert state['status'] not in announced, state['status']      # each step is announced afresh
        announced.append(state['status'])
    assert matrix == example['matrices'][-1] and read(page)['form'] == 'rref'
    # Classify, undo and reset from the keyboard as well.
    tab_to('answer', back=True)
    page.keyboard.press('ArrowDown')
    page.keyboard.press('ArrowDown')
    assert page.locator('#answer').input_value() == 'unique'
    tab_to('BUTTON:Check')
    page.keyboard.press('Enter')
    assert read(page)['feedback'].startswith('Correct.')
    tab_to('undo', back=True)
    page.keyboard.press('Enter')
    assert read(page)['steps'] == 6 and read(page)['matrix'] == example['matrices'][-2]
    tab_to('reset')
    page.keyboard.press('Space')
    assert read(page)['steps'] == 0 and read(page)['matrix'] == example['matrices'][0]
    # The system menu and the entry form work from the keyboard too.
    tab_to('system', back=True)
    page.keyboard.type('Enter')
    assert page.locator('#system').input_value() == 'custom' and page.locator('#custom-form').is_visible()
    tab_to('entry-1-1')
    page.keyboard.type('5')
    page.keyboard.press('Enter')
    assert read(page)['matrix'][0][0] == 5 and read(page)['focus'] == 'edit-custom'


def check_accessibility(page):
    """Native, labeled controls; a table for the matrix; status messages for screen readers."""
    # Every select and input has a <label> with text; every button has its own text.
    unlabeled = page.evaluate('''() => Array.from(document.querySelectorAll('#stepper select, #stepper input, #stepper button'))
        .filter(e => e.tagName === 'BUTTON' ? !e.textContent.trim() : !(e.labels.length && e.labels[0].textContent.trim()))
        .map(e => e.id || e.outerHTML)''')
    assert not unlabeled, unlabeled
    assert page.locator('#stepper select, #stepper input, #stepper button').count() >= 30
    assert page.evaluate('''() => Array.from(document.querySelectorAll('#stepper [role=button], #stepper [onclick], #stepper div[tabindex], #stepper span[tabindex]')).length''') == 0
    for selector in ('#status', '#classify-feedback'):
        region = page.locator(selector)
        assert region.get_attribute('role') == 'status' and region.get_attribute('aria-live') == 'polite'
        assert region.get_attribute('aria-atomic') == 'true'
    assert page.locator('#matrix caption').inner_text().startswith('Augmented matrix with')
    rows = page.locator('#matrix tbody tr').count()
    assert page.locator('#matrix tbody th[scope=row]').count() == rows
    assert page.locator('#matrix thead th[scope=col]').last.inner_text().strip() == 'Constants'
    assert page.locator('#operation fieldset > legend').inner_text() == 'Choose an elementary row operation'
    assert page.locator('.kinds').inner_text().split() == ['Interchange', 'Scaling', 'Replacement']
    assert page.locator('#operation button[type=submit]').get_attribute('aria-describedby') == 'preview'
    # The preview writes the chosen step in the book's notation before it is applied.
    fill_operation(page, replacement(Fraction(-2, 3), 1, 3))
    assert ' '.join(page.locator('#preview').text_content().split()) == '−2/3r1 + r3 row 3 changes'
    page.locator('#replace-k').fill('')
    assert ' '.join(page.locator('#preview').text_content().split()) == 'k r1 + r3'
    fill_operation(page, scaling(Fraction(1, 3), 2))
    assert page.locator('#preview').text_content().strip() == '1/3r2' and page.locator('#preview .fraction').count() == 1
    fill_operation(page, interchange(1, 2))
    assert page.locator('#preview').text_content().strip() == 'r1 ↔ r2'
    # Math is set by book-math.js in the book's Pagella, variables in italic.
    assert page.locator('#matrix .row-name .math i').first.inner_text() == 'r'
    assert page.locator('#matrix .row-name .math sub').first.inner_text() == '1'
    assert 'Pagella' in page.locator('body').evaluate('element => getComputedStyle(element).fontFamily')
    assert page.evaluate('document.fonts.check(\'16px "TeX Gyre Pagella"\')')
    assert page.evaluate('Array.from(document.fonts).some(font => font.family.includes("Pagella") && font.status === "loaded")')
    assert page.locator('body *').evaluate_all('''(elements, green) => elements.some(element =>
        element.getClientRects().length && getComputedStyle(element).backgroundColor === green)''', GREEN)
    # Touch targets.
    small = page.evaluate('''() => Array.from(document.querySelectorAll('#stepper select, #stepper input[type=text], #stepper button, #stepper .kind'))
        .filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).map(e => e.id || e.textContent.trim())''')
    assert not small, small


def check_narrow_layout(page, base):
    """At 375 pixels nothing is cut off, and a matrix too wide for the screen scrolls in its own box."""
    assert page.viewport_size['width'] == 375
    wide = '123456/7891,-98765/432,5,1234567,-1/999999,88:1,2,3,4,5,6:-111111/7,0,0,0,0,222222/5:9,8,7,6,5,4'
    open_widget(page, base, '?mat=' + wide)
    assert read(page)['matrix'] == from_param(wide) and fits(page)
    box = page.locator('#matrix-scroll')
    assert box.evaluate('e => e.scrollWidth > e.clientWidth && e.tabIndex === 0 && e.getAttribute("role") === "group"')
    perform(page, replacement(Fraction(-7, 3), 1, 2))
    perform(page, scaling(1, 2), typed='nothing')
    assert read(page)['error'] and fits(page)
    page.locator('#edit-custom').click()
    assert page.locator('#custom-grid input').count() == 24 and fits(page)
    outside = page.evaluate('''() => Array.from(document.querySelectorAll('#stepper select, #stepper input, #stepper button, #stepper label, #stepper legend, #stepper p'))
        .filter(e => e.getClientRects().length && !e.closest('#matrix-scroll'))
        .filter(e => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5; })
        .map(e => e.id || e.textContent.trim().slice(0, 30))''')
    assert not outside, outside


def check_reduced_motion(browser, base, block):
    """The changed rows flash only when motion is welcome; the tint itself stays either way."""
    for setting, animation in (('no-preference', 'row-stepper-changed'), ('reduce', 'none')):
        context = browser.new_context(viewport={'width': 820, 'height': 900}, reduced_motion=setting)
        page = context.new_page()
        block(page)
        open_widget(page, base)
        perform(page, interchange(1, 3))
        cells = page.locator('#matrix tr.changed td')
        assert cells.count() == 8
        assert cells.first.evaluate('cell => getComputedStyle(cell).animationName') == animation, setting
        assert cells.first.evaluate('cell => getComputedStyle(cell).backgroundColor') != 'rgba(0, 0, 0, 0)'
        assert page.locator('#matrix tr.changed th .visually-hidden').first.text_content().strip() == '(changed by the last step)'
        assert page.evaluate('getComputedStyle(document.documentElement).scrollBehavior') == 'auto'
        context.close()


def check_without_javascript(browser, base, block, examples):
    """Without JavaScript the three starting matrices and the notation are given as text."""
    context = browser.new_context(viewport={'width': 375, 'height': 900}, java_script_enabled=False)
    page = context.new_page()
    block(page)
    page.goto(base + WIDGET, wait_until='load')
    assert page.locator('#stepper').is_hidden() and page.locator('.fallback').is_visible()
    text = page.locator('.fallback').inner_text()
    assert 'needs JavaScript' in text and 'Existence and Uniqueness theorem' in text
    items = page.locator('.fallback li').all_inner_texts()
    assert len(items) == 3
    for item, example in zip(items, examples):
        assert item.startswith(example['title'] + ':'), item
        rows = re.findall(r'\[([^\]]*)\]', item.replace('−', '-'))
        printed = [[Fraction(entry) for entry in row.replace('|', ',').split(',')] for row in rows]
        assert printed == example['matrices'][0], (item, example['matrices'][0])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    context.close()


def check_book(page, base, width, examples):
    """The figure in the book: where it sits, what the text says, and a frame that fits its content."""
    page.goto(base + SECTION, wait_until='networkidle')
    iframe = page.locator(f'iframe#{FRAME}[src*="row-reduction-stepper.html"]')
    assert iframe.count() == 1 and iframe.get_attribute('title')
    # At the very end of the subsection on the three outcomes, before the next one, which is still 1.4.3.
    placement = page.evaluate('''() => {
        const figure = document.getElementById('fig-row-reduction-stepper');
        const section = figure.closest('section');
        const before = n => Boolean(figure.compareDocumentPosition(document.getElementById(n)) & Node.DOCUMENT_POSITION_PRECEDING);
        const blocks = Array.from(section.children).filter(e => !e.classList.contains('autopermalink'));
        const links = e => Array.from(e.querySelectorAll('a')).filter(a => !a.closest('.autopermalink'));
        const heading = id => document.querySelector('#' + id + ' > .heading .codenumber').textContent.trim();
        return { section: section.id, afterTheorem: before('rem-free-variables-count'), afterExample: before('eg-infinitely-many-rr'),
                 beforeNext: !before('subsec-systems-with-parameters'),
                 trailing: blocks.slice(blocks.indexOf(figure) + 1).map(e => e.tagName + '.' + e.className.split(' ')[0]),
                 leading: blocks[blocks.indexOf(figure) - 1].className.split(' ')[0],
                 links: links(blocks[blocks.indexOf(figure) - 1]).map(a => a.getAttribute('href').split('#')[1]),
                 own: links(blocks[blocks.indexOf(figure) + 1]).map(a => [a.getAttribute('href'), a.textContent]),
                 number: document.querySelector('#fig-row-reduction-stepper figcaption .codenumber').textContent.trim(),
                 caption: document.querySelector('#fig-row-reduction-stepper figcaption').textContent,
                 here: heading('subsec-three-outcomes'), next: heading('subsec-systems-with-parameters'),
                 nextTitle: document.querySelector('#subsec-systems-with-parameters > .heading .title').textContent };
    }''')
    assert placement['section'] == 'subsec-three-outcomes' and placement['afterTheorem'] and placement['afterExample'], placement
    assert placement['beforeNext'] and placement['trailing'] == ['DIV.para'] and placement['leading'] == 'para', placement
    assert (placement['here'], placement['next'], placement['nextTitle']) == ('1.4.2', '1.4.3', 'Systems Depending on Parameters'), placement
    assert placement['links'] == ['fig-row-reduction-stepper', 'eg-unique-solution', 'rem-forward-backward', 'thm-rref-unique'], placement['links']
    assert placement['own'] == [['external/demos/row-reduction-stepper.html', 'Open the stepper on its own.']], placement['own']
    assert placement['number'].startswith('1.') and 'Interchange, Scaling, or Replacement' in placement['caption']
    assert page.request.get(base + 'external/demos/row-reduction-stepper.html').status == 200

    iframe.evaluate('frame => { for (let e = frame.parentElement; e; e = e.parentElement) if (e.tagName === "DETAILS") e.open = true; }')
    iframe.scroll_into_view_if_needed()
    frame = iframe.element_handle().content_frame()
    frame.locator('#operation').wait_for(state='visible')

    def frame_fits():
        page.wait_for_function('''id => {
            const frame = document.getElementById(id), inner = frame.contentDocument;
            return Math.abs(frame.clientHeight - inner.body.scrollHeight) <= 2
                && inner.documentElement.scrollHeight <= frame.clientHeight + 2
                && inner.documentElement.scrollWidth <= frame.clientWidth + 1;
        }''', arg=FRAME)
        return iframe.evaluate('frame => frame.clientHeight')

    start_height = frame_fits()
    assert iframe.evaluate('frame => frame.getBoundingClientRect().left >= -1 && frame.getBoundingClientRect().right <= innerWidth + 1')
    matrix = examples[0]['matrices'][0]
    for operation in examples[0]['arrows'][0] + examples[0]['arrows'][1]:
        perform(frame, operation)
        matrix = apply(matrix, operation)
    assert read(frame)['matrix'] == matrix == examples[0]['matrices'][2] and read(frame)['form'] == 'ref'
    frame.locator('#answer').select_option('unique')
    frame.locator('#classify button[type=submit]').click()
    assert read(frame)['feedback'].startswith('Correct.')
    grown = frame_fits()
    assert grown > start_height + 60, (start_height, grown)
    frame.locator('#reset').click()
    page.wait_for_function('([id, height]) => document.getElementById(id).clientHeight < height - 60', arg=[FRAME, grown])
    frame_fits()


def write_preview(browser, base, block, examples):
    """The picture that stands for the figure in print: the first example at its row-echelon form."""
    context = browser.new_context(viewport={'width': 560, 'height': 700}, device_scale_factor=2, reduced_motion='reduce')
    page = context.new_page()
    block(page)
    open_widget(page, base)
    for operation in examples[0]['arrows'][0] + examples[0]['arrows'][1]:
        perform(page, operation)
    assert read(page)['form'] == 'ref'
    page.locator('body').click(position={'x': 2, 'y': 2})
    page.screenshot(path=str(PREVIEW), full_page=True)
    context.close()
    print(f'Wrote {PREVIEW.relative_to(ROOT)}', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site-root', type=Path, default=ROOT / 'output/web', help='Built or downloaded website directory')
    parser.add_argument('--screenshot-dir', type=Path, default=Path('/tmp'))
    parser.add_argument('--write-preview', action='store_true', help='Also save the print preview image of the figure')
    args = parser.parse_args()
    assert (args.site_root / WIDGET).is_file(), args.site_root / WIDGET
    assert (args.site_root / SECTION).is_file(), args.site_root
    args.screenshot_dir.mkdir(parents=True, exist_ok=True)
    examples = [read_example(xmlid) for xmlid in EXAMPLES]
    print('PASS: source examples parsed; every printed matrix follows from the one before by the operations on its arrow', flush=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(args.site_root.resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
            external = []

            def block(page):
                def route_request(route):
                    url = urlsplit(route.request.url)
                    if url.hostname == '127.0.0.1' and url.port == server.server_port:
                        route.continue_()
                    else:
                        external.append(route.request.url)
                        route.abort()
                page.route('**/*', route_request)

            for width in (1440, 820, 375):
                context = browser.new_context(viewport={'width': width, 'height': 1000})
                page = context.new_page()
                errors, bad_responses = [], []
                block(page)
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.on('response', lambda response: bad_responses.append(response.url)
                        if response.status >= 400 and response.request.resource_type in ('document', 'script', 'stylesheet', 'font') else None)
                open_widget(page, base)
                assert fits(page)
                check_presets_match_source(page, examples)
                check_accessibility(page)
                check_book_examples(page, examples, enter=(width == 820))
                page.screenshot(path=str(args.screenshot_dir / f'math53-row-reduction-stepper-{width}.png'), full_page=True)
                check_lost_zero(page, base, examples)
                open_widget(page, base)
                check_undo_reset(page, examples)
                check_rejections(page, examples)
                check_own_matrix(page, base)
                check_keyboard(page, base, examples[0])
                done = 'offline stepper, book examples replayed to their reduced forms, lost zeros, undo/reset, rejected input, own matrix and links, keyboard'
                if width == 1440:
                    cases = check_arithmetic(page, base)
                    forms = check_form_detection(page, base)
                    check_parameters(page, base)
                    done += f', {cases} random operations and {forms} echelon-form cases against Fraction arithmetic, parameters'
                if width == 375:
                    check_narrow_layout(page, base)
                    done += ', 375 px layout'
                # The stepper itself asked for nothing outside this server, and nothing failed to load.
                assert not external and not errors and not bad_responses, (external, errors, bad_responses)

                # The book loads optional online services. Only the local iframe
                # and its contents are part of this integration check.
                check_book(page, base, width, examples)
                external.clear()
                context.close()
                print(f'PASS: {width}px, {done}, and the book figure', flush=True)
            check_reduced_motion(browser, base, block)
            check_without_javascript(browser, base, block, examples)
            assert not external, external
            print('PASS: reduced motion and the no-JavaScript text', flush=True)
            if args.write_preview:
                write_preview(browser, base, block, examples)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
