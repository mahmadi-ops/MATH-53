#!/usr/bin/env python3
"""Check the conceptual checkpoints after a website build.

A checkpoint (an inline exercise whose xml:id begins "ck-") describes a matrix or
some vectors without giving their entries, then asks fill-in, select-all, and
true/false questions that Runestone grades in the browser. This script

1. works every answer out again, separately, with exact arithmetic on many
   concrete matrices and vectors that satisfy the checkpoint's description,
   including the counterexamples quoted in the feedback;
2. compares those answers with the answers, choices, and feedback tests written
   in the book's source, and checks where each checkpoint sits;
3. answers every part in real Chromium, right and wrong, by mouse and by
   keyboard, and checks the grading, the feedback shown, the typeset math, the
   book styling, the accessible names, and the layout on a phone.

Uses installed Chromium, Playwright, and the locally cached MathJax packages in
.cache/figure-theme/node_modules, supplied by the figure authoring environment.
External book services are blocked; the real math renderer and grader run locally.
"""
import argparse
from fractions import Fraction
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from itertools import combinations
from pathlib import Path
import random
import re
import threading
from urllib.parse import unquote, urlsplit

from lxml import etree
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent.parent
XML_ID = '{http://www.w3.org/XML/1998/namespace}id'
GREEN = 'rgb(237, 240, 230)'
GREEN_BORDER = 'rgb(196, 205, 177)'
OLIVE = 'rgb(74, 93, 35)'
WINE = 'rgb(94, 1, 28)'
WINE_TINT = 'rgb(249, 243, 244)'
UNLISTED = 987          # a number no feedback test names: it must reach the general hint
# Script errors that belong to the page, not to the checkpoints: the search index,
# the Sage cell server and Asymptote's WebGL library are external services, blocked
# here (so Sage cells and rotatable 3D figures cannot start); and PreTeXt 2.56.2's
# own handler for releasing the Enter key reads a variable its scripts no longer
# define (after the key has already done its work, so nothing is lost).
KNOWN_ERRORS = ('lunr is not defined', 'knowl_focus_stack is not defined', 'sagecell is not defined',
                'webGLStart is not defined', "Cannot set properties of undefined (setting 'canvasWidth')")

# Where each checkpoint lives, and the givens its introduction must state. The
# givens are the starting point of the independent arithmetic below, so a change
# to one without the other is caught here.
CHECKPOINTS = {
    'ck-new-right-hand-side': {
        'source': 'vectors/sec-homogeneous-systems.ptx',
        'page': 'sec-homogeneous-systems',
        'subsection': 'subsec-structure-of-solutions',
        'title': 'Solutions for a New Right-Hand Side',
        'givens': [r'\vec{p}=(1,0,2)', r'\vec{v}_1=(-1,1,3)', r'\vec{q}=(2,5,0)',
                   r'\vec{p}+s\vec{v}_1', 'threecolumns'],
    },
    'ck-one-relation': {
        'source': 'vectors/sec-linear-independence.ptx',
        'page': 'sec-linear-independence',
        'subsection': 'subsec-independence-challenge',
        'title': 'What One Relation Tells You',
        'givens': [r'2\vec{u}_1-\vec{u}_2+3\vec{u}_4=\vec{0}'],
    },
    'ck-rank-without-entries': {
        'source': 'subspaces/sec-column-null-space.ptx',
        'page': 'sec-column-null-space',
        'subsection': 'subsec-rank-nullity',
        'title': 'Rank and Nullity Without the Entries',
        'givens': [r'4\times6', r'A\vec{x}=\vec{0}', 'isaplanethroughtheorigin'],
    },
    'ck-det-without-entries': {
        'source': 'determinants/sec-determinants-inverses-products.ptx',
        'page': 'sec-determinants-inverses-products',
        'subsection': 'subsec-det-computations',
        'title': 'Determinants Without the Entries',
        'givens': [r'3\times3', r'\detA=5', r'\vec{r}_1,\vec{r}_2,\vec{r}_3'],
    },
    'ck-coordinates-without-vectors': {
        'source': 'vector-spaces/sec-coordinates.ptx',
        'page': 'sec-coordinates',
        'subsection': 'subsec-coordinates',
        'title': 'Coordinates Without the Vectors',
        'givens': [r'\vec{u}_1=\vec{v}_1+\vec{v}_2', r'\vec{u}_2=2\vec{v}_1-\vec{v}_2',
                   r'\mathcal{B}_1=\{\vec{u}_1,\vec{u}_2\}', r'\mathcal{B}_2=\{\vec{v}_1,\vec{v}_2\}'],
    },
    'ck-basis-from-change-of-basis': {
        'source': 'vector-spaces/sec-coordinates.ptx',
        'page': 'sec-coordinates',
        'subsection': 'subsec-change-of-basis-rn',
        'title': 'Finding a Basis from Its Change of Basis Matrix',
        'givens': [r'\mathcal{B}_1=\{\vec{u}_1,\vec{u}_2\}', r'\mathcal{B}_2=\{\vec{v}_1,\vec{v}_2\}',
                   r'P_{\mathcal{B}_2\leftarrow\mathcal{B}_1}=\begin{bmatrix}2\amp1\\1\amp1\end{bmatrix}'],
    },
    'ck-powers-without-matrix': {
        'source': 'eigenvalues/sec-eigenvalues.ptx',
        'page': 'sec-eigenvalues',
        'subsection': 'subsec-eigenvalue-definition',
        'title': 'Powers Without the Matrix',
        'givens': [r'A\vec{v}_1=2\vec{v}_1', r'A\vec{v}_2=-\vec{v}_2',
                   r'\vec{x}=3\vec{v}_1+\vec{v}_2'],
    },
    'ck-shape-orientation': {
        'source': 'orthogonality/sec-gram-schmidt.ptx',
        'page': 'sec-gram-schmidt',
        'subsection': 'subsec-qr-geometry',
        'title': 'Redesign the Transformed Cube',
        'givens': [r'A=Q(\pi/4)R(1,2)', r'R(s,k)', r'Q(\theta)'],
    },
}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


# ---------------------------------------------------------------------------
# Exact linear algebra. A matrix is a list of rows; a vector is a list.
# ---------------------------------------------------------------------------
def fractions(values):
    return [Fraction(v) for v in values]


def add(*vectors):
    return [sum(entries) for entries in zip(*vectors)]


def scale(k, vector):
    return [Fraction(k) * entry for entry in vector]


def combine(weights, vectors):
    return add(*[scale(k, v) for k, v in zip(weights, vectors)])


def transpose(matrix):
    return [list(row) for row in zip(*matrix)]


def with_columns(vectors):
    return transpose(vectors)


def times(matrix, vector):
    return [sum(a * x for a, x in zip(row, vector)) for row in matrix]


def product(first, second):
    return transpose([times(first, column) for column in transpose(second)])


def identity(n):
    return [[Fraction(i == j) for j in range(n)] for i in range(n)]


def echelon(matrix):
    """Row-reduce a copy; return it with the list of pivot columns."""
    rows = [fractions(row) for row in matrix]
    pivots, r = [], 0
    for c in range(len(rows[0]) if rows else 0):
        pivot = next((i for i in range(r, len(rows)) if rows[i][c] != 0), None)
        if pivot is None:
            continue
        rows[r], rows[pivot] = rows[pivot], rows[r]
        rows[r] = [entry / rows[r][c] for entry in rows[r]]
        for i in range(len(rows)):
            if i != r and rows[i][c] != 0:
                rows[i] = [a - rows[i][c] * b for a, b in zip(rows[i], rows[r])]
        pivots.append(c)
        r += 1
    return rows, pivots


def rank(matrix):
    return len(echelon(matrix)[1])


def rank_of(vectors):
    return rank(with_columns(vectors))


def det(matrix):
    """Cofactor expansion along the first row: no row operations, on purpose."""
    if len(matrix) == 1:
        return Fraction(matrix[0][0])
    return sum((-1) ** j * Fraction(matrix[0][j]) *
               det([row[:j] + row[j + 1:] for row in matrix[1:]])
               for j in range(len(matrix)))


def coordinates(vector, basis):
    """The unique weights writing vector in terms of an independent list."""
    assert rank_of(basis) == len(basis), 'not independent'
    assert rank_of(basis + [vector]) == len(basis), 'not in the span'
    rows, pivots = echelon([column + [entry] for column, entry in zip(with_columns(basis), vector)])
    assert pivots == list(range(len(basis)))
    return [rows[i][-1] for i in range(len(basis))]


def random_vector(rng, n, low=-4, high=4):
    return fractions(rng.randint(low, high) for _ in range(n))


def random_matrix(rng, rows, columns, wanted_rank=None):
    while True:
        matrix = [random_vector(rng, columns) for _ in range(rows)]
        if wanted_rank is None or rank(matrix) == wanted_rank:
            return matrix


def always(samples):
    """A statement "must be true" when it holds in every sample."""
    samples = list(samples)
    assert samples
    return all(samples)


def agreed(values):
    """A numerical answer must come out the same in every sample."""
    values = list(values)
    assert values and all(value == values[0] for value in values), values[:5]
    return values[0]


# ---------------------------------------------------------------------------
# One model per checkpoint. Each returns the answers it derives:
# blanks by name, select-all truth values by task, true/false by task.
# ---------------------------------------------------------------------------
def model_new_right_hand_side(rng):
    p, v, q = fractions([1, 0, 2]), fractions([-1, 1, 3]), fractions([2, 5, 0])
    core = [fractions([1, 1, 0]), fractions([3, 0, 1])]     # its null space is the line through v
    seconds, thirds, votes = [], [], []
    for _ in range(40):
        # Every matrix with three columns whose null space is that line.
        A = product(random_matrix(rng, rng.randint(2, 4), 2, wanted_rank=2), core)
        assert rank(A) == 2 and not any(times(A, v))
        b, c = times(A, p), times(A, q)
        assert any(b) and b != c
        # Solutions of Ax = c are q + s v; the first entry vanishes for one s only.
        s = -q[0] / v[0]
        x = add(q, scale(s, v))
        assert x[0] == 0 and times(A, x) == c
        assert rank(A + [fractions([1, 0, 0])]) == 3          # ... so that solution is unique
        seconds.append(x[1])
        thirds.append(x[2])
        target = add(b, c)
        votes.append([times(A, w) == target for w in (
            add(p, q), add(p, q, scale(-4, v)), add(q, v), scale(2, p), scale(Fraction(1, 2), add(p, q)))])
    return ({'rhsSecond': agreed(seconds), 'rhsThird': agreed(thirds)},
            {'ck-new-rhs-sum': [always(column) for column in zip(*votes)]}, {})


def model_one_relation(rng):
    weights = fractions([2, -1, 0, 3])
    samples = []
    for n in (2, 3, 3, 4, 4, 5, 5):
        for _ in range(8):
            u1, u3, u4 = (random_vector(rng, n) for _ in range(3))
            samples.append([u1, add(scale(2, u1), scale(3, u4)), u3, u4])
    # The vectors quoted in the feedback as counterexamples.
    samples.append([fractions(v) for v in ([1, 0, 0], [2, 3, 0], [0, 0, 1], [0, 1, 0])])
    votes = []
    for u1, u2, u3, u4 in samples:
        assert not any(combine(weights, [u1, u2, u3, u4]))   # the relation holds
        assert not any(times(with_columns([u1, u2, u3, u4]), weights))
        votes.append([
            rank_of([u1, u2, u4]) < 3,
            rank_of([u2, u4, u1]) == rank_of([u2, u4]),
            rank_of([u1, u2, u4, u3]) == rank_of([u1, u2, u4]),
            rank_of([u1, u3, u4]) == rank_of([u1, u2, u3, u4]),
            rank_of([u1, u2]) < 2,
        ])
    blanks = dict(zip(['relFirst', 'relSecond', 'relThird', 'relFourth'], weights))
    return blanks, {'ck-one-relation-consequences': [always(column) for column in zip(*votes)]}, {}


def model_rank_without_entries(rng):
    samples = [random_matrix(rng, 4, 6, wanted_rank=4) for _ in range(40)]
    # The matrix quoted in the feedback: pivots in columns 1, 2, 3, 6.
    quoted = [[0] * 6 for _ in range(4)]
    for row, column in enumerate([0, 1, 2, 5]):
        quoted[row][column] = 1
    samples.append([fractions(row) for row in quoted])
    ambient, nullity, ranks, votes = [], [], [], []
    for A in samples:
        n = len(A[0])
        # "The solution set of Ax = 0 is a plane": count the free variables directly.
        free = [c for c in range(n) if c not in echelon(A)[1]]
        assert len(free) == 2
        ambient.append(n)
        nullity.append(len(free))
        # The rank is the dimension of the column space: count a basis chosen from the columns.
        columns, basis = transpose(A), []
        for column in columns:
            if rank_of(basis + [column]) > len(basis):
                basis.append(column)
        ranks.append(len(basis))
        consistent = all(rank([row + [e] for row, e in zip(A, b)]) == rank(A) for b in identity(4))
        votes.append([
            consistent,
            len(free) == 0,
            consistent and len(free) > 0,
            any(det(with_columns(list(four))) != 0 for four in combinations(columns, 4)),
            det(with_columns(columns[:4])) != 0,
        ])
    assert not any(transpose(samples[-1])[3])                 # its fourth column is zero
    return ({'nulAmbient': agreed(ambient), 'nulDimension': agreed(nullity), 'rankValue': agreed(ranks)},
            {'ck-rank-consequences': [always(column) for column in zip(*votes)]}, {})


def model_det_without_entries(rng):
    samples = []
    while len(samples) < 40:
        A = random_matrix(rng, 3, 3)
        if det(A) != 0:
            # Rescale one row so that the determinant is exactly 5.
            samples.append([scale(Fraction(5) / det(A), A[0]), A[1], A[2]])
    # The two matrices described in the feedback of the true/false part.
    diagonal = lambda entries: [[Fraction(e if i == j else 0) for j, e in enumerate(entries)] for i in range(3)]
    samples += [diagonal([5, 1, 1]), diagonal([-5, -1, 1])]
    doubled, replaced, sums, differences, plus_identity = [], [], [], [], []
    for A in samples:
        assert det(A) == 5
        r1, r2, r3 = A
        doubled.append(det([scale(2, row) for row in A]))
        replaced.append(det([add(r1, scale(2, r3)), r2, r3]))
        sums.append(det([add(r1, r2), add(r2, r3), add(r3, r1)]))
        differences.append(det([add(r1, scale(-1, r2)), add(r2, scale(-1, r3)), add(r3, scale(-1, r1))]))
        plus_identity.append(det([add(row, e) for row, e in zip(A, identity(3))]))
    assert plus_identity[-2:] == [24, 0]                      # the numbers the feedback quotes
    return ({'detDouble': agreed(doubled), 'detReplace': agreed(replaced),
             'detSums': agreed(sums), 'detDifferences': agreed(differences)},
            {}, {'ck-det-of-sum': always(value == 6 for value in plus_identity)})


def model_coordinates_without_vectors(rng):
    forward, backward, votes = [], [], []
    for n in (2, 2, 3, 3, 4, 5):
        for _ in range(8):
            while True:
                v1, v2 = random_vector(rng, n), random_vector(rng, n)
                if rank_of([v1, v2]) == 2:
                    break
            u1, u2 = add(v1, v2), add(scale(2, v1), scale(-1, v2))
            B1, B2 = [u1, u2], [v1, v2]
            assert rank_of(B1) == 2                           # B1 really is a basis of the same plane
            forward.append(tuple(coordinates(combine([3, 1], B1), B2)))
            backward.append(tuple(coordinates(combine([4, 1], B2), B1)))
            # A vector with the same coordinates (a, b) in both bases: a u1 + b u2 = a v1 + b v2.
            P = with_columns([coordinates(u1, B2), coordinates(u2, B2)])
            shared = det([add(row, scale(-1, e)) for row, e in zip(P, identity(2))]) == 0
            votes.append([
                coordinates(u2, B2) == [2, -1],
                coordinates(u2, B1) == [0, 1],
                coordinates(v1, B1) == [1, 1],
                shared,
            ])
            assert coordinates(v1, B1) == [Fraction(1, 3), Fraction(1, 3)]   # as the feedback says
    first, second = agreed(forward), agreed(backward)
    return ({'forwardFirst': first[0], 'forwardSecond': first[1],
             'backwardFirst': second[0], 'backwardSecond': second[1]},
            {'ck-coordinates-statements': [always(column) for column in zip(*votes)]}, {})


def model_basis_from_change_of_basis(rng):
    """P is the change of basis matrix from B1 = {u1, u2} to B2 = {v1, v2}.

    In part (a) the vectors (1, 1), (1, 2) are B2 and B1 is asked for; in part (b)
    the same two vectors are B1 and B2 is asked for. Each answer is found by a search
    that does not use the argument of the feedback: among all pairs of integer
    vectors in a grid, exactly one pair has the coordinate vectors that P prescribes.
    """
    P = [fractions([2, 1]), fractions([1, 1])]
    columns = transpose(P)
    given = [fractions([1, 1]), fractions([1, 2])]
    grid = [fractions([a, b]) for a in range(-6, 7) for b in range(-6, 7)]

    def only(candidates):
        found = list(candidates)
        assert len(found) == 1, found
        return found[0]

    # (a) u_j is the one vector whose coordinates relative to the given basis are column j.
    old = [only(u for u in grid if coordinates(u, given) == column) for column in columns]
    assert rank_of(old) == 2
    # (b) the given vectors must have the coordinates of column j relative to {v1, v2}.
    independent = [(v1, v2) for v1 in grid for v2 in grid if rank_of([v1, v2]) == 2]
    new = only(pair for pair in independent
               if [coordinates(u, list(pair)) for u in given] == columns)
    # The wrong answers that the feedback names.
    assert times(P, given[0]) == [3, 2] and times(P, given[1]) == [4, 3]
    assert coordinates(new[0], given) == [1, -1] and coordinates(new[1], given) == [-1, 2]
    return ({'oldFirstTop': old[0][0], 'oldFirstBottom': old[0][1],
             'oldSecondTop': old[1][0], 'oldSecondBottom': old[1][1],
             'newFirstTop': new[0][0], 'newFirstBottom': new[0][1],
             'newSecondTop': new[1][0], 'newSecondBottom': new[1][1]}, {}, {})


def model_powers_without_matrix(rng):
    once, fourth, votes = [], [], []
    for n in (2, 2, 3, 3, 4):
        for _ in range(8):
            while True:
                S = random_matrix(rng, n, n)
                if det(S) != 0:
                    break
            inverse_columns = [coordinates(e, transpose(S)) for e in identity(n)]
            others = [rng.choice([2, -1, 0, 1, 3, -2]) for _ in range(n - 2)]
            D = [[Fraction(d if i == j else 0) for j, d in enumerate([2, -1] + others)] for i in range(n)]
            A = product(product(S, D), with_columns(inverse_columns))
            v1, v2 = transpose(S)[0], transpose(S)[1]
            assert times(A, v1) == scale(2, v1) and times(A, v2) == scale(-1, v2)
            x = add(scale(3, v1), v2)
            Ax = times(A, x)
            A4x = x
            for _ in range(4):
                A4x = times(A, A4x)
            once.append(tuple(coordinates(Ax, [v1, v2])))
            fourth.append(tuple(coordinates(A4x, [v1, v2])))
            eigenvector = lambda w: any(w) and rank_of([w, times(A, w)]) == 1
            votes.append([eigenvector(w) for w in (
                scale(5, v1), add(v1, v2), times(A, v1), add(times(A, v2), v2), add(Ax, scale(-2, x)))])
    first, second = agreed(once), agreed(fourth)
    return ({'onceFirst': first[0], 'onceSecond': first[1],
             'fourthFirst': second[0], 'fourthSecond': second[1]},
            {'ck-powers-eigenvectors': [always(column) for column in zip(*votes)]}, {})


def model_shape_orientation(rng):
    """A = Q(theta) R(s, k): Q(theta) turns about the y-axis, R(s, k) shears and stretches.

    The rotation is played by several rotations about the y-axis with rational cosine
    and sine, so that everything stays exact; the answers must not depend on which.
    Each goal is then tested on every R(s, k) in a grid, and exactly one must pass.
    """
    def rotation(c, s):
        return [[c, 0, s], [0, 1, 0], [-s, 0, c]]

    def deformation(s, k):
        return [[Fraction(1), s, Fraction(0)], [Fraction(0), Fraction(1), Fraction(0)],
                [Fraction(0), Fraction(0), k]]

    def gram(matrix):          # all dot products of the images of e1, e2, e3
        return product(transpose(matrix), matrix)

    rotations = [rotation(Fraction(a, c), Fraction(b, c)) for a, b, c in [(3, 4, 5), (4, 3, 5), (5, 12, 13), (1, 0, 1)]]
    for Q in rotations:
        assert product(transpose(Q), Q) == identity(3)
    grid = [(Fraction(s), Fraction(k)) for s in range(-3, 4) for k in range(0, 6)]
    original = deformation(Fraction(1), Fraction(2))

    def only(goal):
        found = [pair for pair in grid if all(goal(Q, *pair) for Q in rotations)]
        assert len(found) == 1, found
        return found[0]

    def first_edges_dot(matrix):
        columns = transpose(matrix)
        return sum(a * b for a, b in zip(columns[0], columns[1]))

    # (a) No deformation: Q R(s, k) keeps every length and angle, like Q itself.
    remove = only(lambda Q, s, k: gram(product(Q, deformation(s, k))) == identity(3))
    # (b) No rotation: R(s, k) has the same lengths, angles and orientation as A.
    keep = only(lambda Q, s, k: gram(deformation(s, k)) == gram(product(Q, original))
                and det(deformation(s, k)) == det(product(Q, original)))
    # (c) Same rotation and shear coefficient, twice the volume.
    double = only(lambda Q, s, k: s == 1
                  and det(product(Q, deformation(s, k))) == 2 * det(product(Q, original)))
    # (d) Same rotation and volume, first two edges perpendicular.
    right = only(lambda Q, s, k: first_edges_dot(product(Q, deformation(s, k))) == 0
                 and det(product(Q, deformation(s, k))) == det(product(Q, original)))
    return ({'removeShapeS': remove[0], 'removeShapeK': remove[1],
             'keepShapeS': keep[0], 'keepShapeK': keep[1],
             'doubleS': double[0], 'doubleK': double[1],
             'rightAngleS': right[0], 'rightAngleK': right[1]}, {}, {})


MODELS = {
    'ck-new-right-hand-side': model_new_right_hand_side,
    'ck-one-relation': model_one_relation,
    'ck-rank-without-entries': model_rank_without_entries,
    'ck-det-without-entries': model_det_without_entries,
    'ck-coordinates-without-vectors': model_coordinates_without_vectors,
    'ck-basis-from-change-of-basis': model_basis_from_change_of_basis,
    'ck-powers-without-matrix': model_powers_without_matrix,
    'ck-shape-orientation': model_shape_orientation,
}


# ---------------------------------------------------------------------------
# The book's source.
# ---------------------------------------------------------------------------
def squeeze(text):
    return re.sub(r'\s+', '', text)


def words(text):
    return ' '.join(text.split())


def plain_runs(element):
    """The stretches of ordinary words in a feedback, in order, to look for on the page.

    Formulas and cross-references are typeset differently on the page, and the
    punctuation after a formula moves into it, so only the words between them count.
    """
    runs = [element.text or ''] + [child.tail or '' for child in element.iter() if child is not element]
    runs = [words(run).strip(' .,;:()') for run in runs]
    runs = [run for run in runs if len(run) >= 3]
    assert runs, etree.tostring(element)[:200]
    return runs


def shows(text, runs):
    """Whether the text contains all the runs, one after another."""
    position = 0
    for run in runs:
        position = text.find(run, position)
        if position < 0:
            return False
        position += len(run)
    return True


def source_ids():
    """Every xml:id in the book, and the ids of the checkpoints among them."""
    ids, checkpoints = set(), set()
    for path in (ROOT / 'source').rglob('*.ptx'):
        tree = etree.parse(str(path))
        ids.update(tree.xpath('//@xml:id'))
        checkpoints.update(tree.xpath('//exercise[starts-with(@xml:id, "ck-")]/@xml:id'))
    return ids, checkpoints


def read_checkpoint(ident, known_ids):
    info = CHECKPOINTS[ident]
    tree = etree.parse(str(ROOT / 'source' / info['source']))
    (exercise,) = tree.xpath('//exercise[@xml:id=$id]', id=ident)
    subsection = exercise.getparent()
    assert subsection.tag == 'subsection' and subsection.get(XML_ID) == info['subsection'], ident
    assert exercise.getnext() is None, f'{ident} is not at the end of its subsection'
    assert words(exercise.findtext('title')) == info['title']
    introduction = squeeze(''.join(exercise.find('introduction').itertext()))
    for given in info['givens']:
        assert squeeze(given) in introduction, (ident, given)
    for ref in exercise.xpath('.//xref/@ref'):
        assert ref in known_ids, (ident, ref)
    tasks, names = [], []
    for task in exercise.findall('task'):
        task_id = task.get(XML_ID)
        assert task_id.startswith('ck-') and task_id != ident
        statement = task.find('statement')
        if task.find('choices') is not None:
            choices = task.find('choices')
            assert choices.get('multiple-correct') == 'yes', task_id
            options = []
            for choice in choices.findall('choice'):
                assert words(''.join(choice.find('statement').itertext())), task_id
                options.append({'correct': choice.get('correct') == 'yes',
                                'run': plain_runs(choice.find('feedback/p'))})
            assert 'Select all' in words(''.join(statement.itertext())), task_id
            tasks.append({'id': task_id, 'kind': 'select', 'options': options})
        elif statement.get('correct') in ('yes', 'no'):
            feedback = task.find('feedback/p')
            verdict = statement.get('correct') == 'yes'
            assert (feedback.text or '').strip().startswith('True.' if verdict else 'False.'), task_id
            tasks.append({'id': task_id, 'kind': 'truefalse', 'correct': verdict,
                          'run': plain_runs(feedback)})
        else:
            blanks = []
            for fillin in statement.iter('fillin'):
                name = fillin.get('name')
                assert name and name not in names and fillin.get('mode') == 'number', (task_id, name)
                names.append(name)
                (evaluate,) = task.xpath('evaluation/evaluate[@name=$name]', name=name)
                tests = evaluate.findall('test')
                (right,) = [test for test in tests if test.get('correct') == 'yes']
                assert tests[0] is right
                answer = Fraction(fillin.get('answer'))
                assert Fraction(right.find('numcmp').get('value')) == answer, (task_id, name)
                # The last test accepts any number, so every wrong answer gets a hint.
                general = tests[-1].find('numcmp')
                assert general.get('value') is None, (task_id, name)
                assert Fraction(general.get('min')) <= -UNLISTED and Fraction(general.get('max')) >= UNLISTED
                hints = {}
                for test in tests[1:-1]:
                    value = Fraction(test.find('numcmp').get('value'))
                    assert value != answer and value not in hints and value != UNLISTED, (task_id, name, value)
                    hints[value] = plain_runs(test.find('feedback/p'))
                for test in tests:
                    assert words(''.join(test.find('feedback').itertext())), (task_id, name)
                blanks.append({'name': name, 'answer': answer, 'hints': hints,
                               'right': plain_runs(right.find('feedback/p')),
                               'general': plain_runs(tests[-1].find('feedback/p'))})
            assert blanks and len(task.findall('evaluation/evaluate')) == len(blanks), task_id
            tasks.append({'id': task_id, 'kind': 'blanks', 'blanks': blanks})
    assert tasks, ident
    return {'id': ident, **info, 'tasks': tasks}


def compare_with_model(checkpoint, rng):
    blanks, selects, truefalse = MODELS[checkpoint['id']](rng)
    seen_blanks, seen_selects, seen_truefalse = {}, {}, {}
    for task in checkpoint['tasks']:
        if task['kind'] == 'blanks':
            seen_blanks.update({blank['name']: blank['answer'] for blank in task['blanks']})
        elif task['kind'] == 'select':
            seen_selects[task['id']] = [option['correct'] for option in task['options']]
        else:
            seen_truefalse[task['id']] = task['correct']
    assert seen_blanks == blanks, (checkpoint['id'], seen_blanks, blanks)
    assert seen_selects == selects, (checkpoint['id'], seen_selects, selects)
    assert seen_truefalse == truefalse, (checkpoint['id'], seen_truefalse, truefalse)
    for answers in selects.values():
        assert any(answers) and not all(answers)        # a real choice in both directions


# ---------------------------------------------------------------------------
# The built page.
# ---------------------------------------------------------------------------
def number_text(value):
    return str(value.numerator) if value.denominator == 1 else str(float(value))


def open_checkpoint(page, base, checkpoint, width):
    page.set_viewport_size({'width': width, 'height': 1000})
    page.goto(f'{base}/{checkpoint["page"]}.html', wait_until='networkidle')
    page.evaluate('localStorage.clear()')
    page.reload(wait_until='networkidle')
    box = page.locator('#' + checkpoint['id'])
    assert box.evaluate('e => e.tagName') == 'DETAILS' and not box.evaluate('e => e.open')
    box.locator(':scope > summary').click()
    assert box.evaluate('e => e.open')
    ids = ['rs-' + task['id'] for task in checkpoint['tasks']]
    page.wait_for_function('''ids => ids.every(id => window.componentMap?.[id] &&
        document.getElementById(id)?.classList.contains('runestone-component-ready'))''', arg=ids, timeout=30000)
    typeset(page, box)
    return box


def typeset(page, region):
    """Wait until MathJax has replaced every formula in a region; fail on TeX errors."""
    handle = region.element_handle()
    page.wait_for_function('''e => e.querySelector('mjx-container') &&
        ![...e.querySelectorAll('.process-math')].some(m => !m.querySelector('mjx-container'))''',
        arg=handle, timeout=30000)
    assert '\\(' not in region.inner_text() and '\\vec' not in region.inner_text()
    assert not region.locator('[data-mml-node="merror"]').count()


def check_placement(page, box, checkpoint):
    heading = box.locator(':scope > summary .heading')
    assert heading.locator('.type').inner_text() == 'Checkpoint'
    number = heading.locator('.codenumber').inner_text()
    assert re.fullmatch(r'\d+\.\d+', number), number
    assert words(heading.locator('.title').inner_text()).rstrip('.') == checkpoint['title']
    assert box.evaluate('''(e, id) => e.parentElement.id === id &&
        [...e.parentElement.children].filter(c => !c.classList.contains('autopermalink')).at(-1) === e''',
                        checkpoint['subsection'])
    labels = box.locator('article.task > .heading .codenumber').all_inner_texts()
    assert labels == [f'({letter})' for letter in 'abcdef'[:len(checkpoint['tasks'])]], labels
    return number


def feedback_of(page, task):
    return page.locator(f'#rs-{task["id"]}_feedback')


def grade(page, task):
    """Press the part's button and wait for fresh feedback, not the previous attempt's."""
    feedback = feedback_of(page, task)
    feedback.evaluate('e => e.replaceChildren()')
    page.locator('#rs-' + task['id']).get_by_role('button', name='Check me', exact=False).click()
    page.wait_for_function('e => e.textContent.trim().length > 0', arg=feedback.element_handle(), timeout=10000)


def expect_grade(page, task, verdict):
    page.wait_for_function('([id, verdict]) => window.componentMap[id].correct === verdict',
                           arg=['rs-' + task['id'], verdict], timeout=10000)
    feedback = feedback_of(page, task)
    if feedback.locator('.process-math').count():
        typeset(page, feedback)
    classes = feedback.get_attribute('class') or ''
    assert ('alert-danger' in classes) != verdict, (task['id'], classes)
    return feedback


def tab_to(page, task, wanted):
    """Press Tab until a control of this part is reached, never leaving the part.

    Typeset formulas are focus stops too (MathJax lets readers explore them), so
    the next control can be more than one Tab away.
    """
    for _ in range(16):
        page.keyboard.press('Tab')
        stop = page.evaluate('''part => { const e = document.activeElement;
            return {id: e.id, tag: e.tagName, inside: document.getElementById(part).contains(e)}; }''',
            'rs-' + task['id'])
        assert stop['inside'], (wanted, stop)
        if stop['id'] == wanted or (wanted == 'BUTTON' and stop['tag'] == 'BUTTON'):
            return
    raise AssertionError(f'Tab never reached {wanted}')


def check_blanks(page, checkpoint, task):
    group = page.locator('#rs-' + task['id'])
    blanks = task['blanks']
    inputs = {blank['name']: page.locator(f'#{checkpoint["id"]}-{blank["name"]}') for blank in blanks}
    assert group.locator('input').count() == len(blanks)
    assert group.get_attribute('role') == 'group' and group.get_attribute('aria-label')
    feedback = feedback_of(page, task)
    assert feedback.get_attribute('role') == 'status' and feedback.get_attribute('aria-live') == 'polite'
    assert not feedback.inner_text().strip()
    for locator in inputs.values():
        assert locator.get_attribute('type') == 'number' and locator.input_value() == ''

    def enter(values):
        for name, value in values.items():
            inputs[name].fill('' if value is None else number_text(Fraction(value)))
        grade(page, task)

    def lines():
        # One line of feedback per blank, in order. (Runestone uses a list for several blanks.)
        items = feedback.locator('li') if len(blanks) > 1 else feedback.locator(':scope > span')
        assert items.count() == len(blanks), (task['id'], items.count())
        return [words(text) for text in items.all_inner_texts()]

    right = {blank['name']: blank['answer'] for blank in blanks}
    # Nothing typed yet: every blank is reported, none is called correct.
    page.locator('#rs-' + task['id']).get_by_role('button', name='Check me', exact=False).click()
    expect_grade(page, task, False)
    assert all('No answer provided' in line for line in lines())
    # All correct.
    enter(right)
    expect_grade(page, task, True)
    for blank, line in zip(blanks, lines()):
        assert '✔' in line and shows(line, blank['right']), (blank['name'], line)
    # One blank wrong at a time, with every wrong value the source singles out,
    # then with a number it does not name, then left empty.
    for index, blank in enumerate(blanks):
        trials = list(blank['hints'].items()) + [(Fraction(UNLISTED), blank['general']), (None, ['No answer provided'])]
        for value, run in trials:
            enter({**right, blank['name']: value})
            expect_grade(page, task, False)
            shown = lines()
            assert '✖' in shown[index] and shows(shown[index], run), (blank['name'], value, shown[index])
            assert all('✔' in line for i, line in enumerate(shown) if i != index), (blank['name'], value)
            # (Runestone records an empty blank as "not answered" instead of "wrong".)
            marks = page.evaluate('id => window.componentMap[id].isCorrectArray', 'rs-' + task['id'])
            assert [mark is True for mark in marks] == [i != index for i in range(len(blanks))], marks
        # Each blank points at its own feedback line for screen readers.
        described = inputs[blank['name']].get_attribute('aria-describedby')
        assert described and page.locator('#' + described).count() == 1
    # A wrong answer can be corrected and checked again.
    enter(right)
    expect_grade(page, task, True)
    # Keyboard only: type in each blank, Tab to the button, press Enter.
    first = inputs[blanks[0]['name']]
    for locator in inputs.values():
        locator.fill('')
    first.focus()
    for index, blank in enumerate(blanks):
        assert page.evaluate('document.activeElement.id') == f'{checkpoint["id"]}-{blank["name"]}'
        page.keyboard.type(number_text(blank['answer'] + (1 if index == 0 else 0)))
        following = blanks[index + 1]['name'] if index + 1 < len(blanks) else None
        tab_to(page, task, f'{checkpoint["id"]}-{following}' if following else 'BUTTON')
    page.keyboard.press('Enter')
    expect_grade(page, task, False)
    first.focus()
    page.keyboard.press('Control+a')
    page.keyboard.type(number_text(blanks[0]['answer']))
    tab_to(page, task, 'BUTTON')
    page.keyboard.press('Space')
    expect_grade(page, task, True)


def check_select(page, checkpoint, task):
    group = page.locator('#rs-' + task['id'])
    options = task['options']
    boxes = group.get_by_role('checkbox')
    assert boxes.count() == len(options)
    fieldset = group.locator('fieldset')
    assert fieldset.get_attribute('role') == 'group'
    assert fieldset.get_attribute('aria-labelledby') == f'rs-{task["id"]}_prompt'
    feedback = feedback_of(page, task)
    assert feedback.get_attribute('role') == 'status' and feedback.get_attribute('aria-live') == 'polite'
    assert not feedback.inner_text().strip()
    # Every box is inside its own label, so the sentence is its accessible name.
    assert group.evaluate('''e => [...e.querySelectorAll('input[type=checkbox]')].every(i =>
        i.labels.length === 1 && i.labels[0].innerText.trim().length > 3)''')
    correct = [option['correct'] for option in options]

    def choose(selection, verdict):
        """Tick exactly these boxes and grade; each ticked option, and no other, is explained."""
        for index, wanted in enumerate(selection):
            boxes.nth(index).set_checked(wanted)
        grade(page, task)
        expect_grade(page, task, verdict)
        # Runestone lists the explanations by option letter: <li value="1"> is option A.
        explained = {int(item.get_attribute('value')) - 1: words(item.inner_text())
                     for item in feedback.locator('ol > li').all()}
        assert sorted(explained) == [index for index, wanted in enumerate(selection) if wanted], (task['id'], selection)
        for index, text in explained.items():
            assert shows(text, options[index]['run']), (task['id'], index, text)

    choose(correct, True)
    choose([True] * len(options), False)
    choose([False] * len(options), False)
    for index in range(len(options)):
        # One box different from the right answer, in either direction, is not enough.
        choose(correct[:index] + [not correct[index]] + correct[index + 1:], False)
    # Keyboard only: Space toggles a box, Tab moves on, Enter on the button grades.
    choose([False] * len(options), False)
    boxes.nth(0).focus()
    for index, wanted in enumerate(correct):
        assert page.evaluate('document.activeElement.id') == f'rs-{task["id"]}_opt_{index}'
        if wanted:
            page.keyboard.press('Space')
        tab_to(page, task, f'rs-{task["id"]}_opt_{index + 1}' if index + 1 < len(correct) else 'BUTTON')
    page.keyboard.press('Enter')
    expect_grade(page, task, True)


def check_truefalse(page, checkpoint, task):
    group = page.locator('#rs-' + task['id'])
    radios = group.get_by_role('radio')
    assert radios.count() == 2
    assert group.get_by_role('radiogroup').get_attribute('aria-labelledby') == f'rs-{task["id"]}_prompt'
    feedback = feedback_of(page, task)
    assert feedback.get_attribute('aria-live') == 'polite' and not feedback.inner_text().strip()
    for answer in (not task['correct'], task['correct'], not task['correct'], task['correct']):
        radios.nth(0 if answer else 1).check()
        grade(page, task)
        shown = words(expect_grade(page, task, answer == task['correct']).inner_text())
        assert shows(shown, task['run']) and ('True.' if task['correct'] else 'False.') in shown
    radios.nth(0).focus()
    page.keyboard.press('ArrowDown')
    assert radios.nth(1).is_checked()
    page.keyboard.press('Tab')
    page.keyboard.press('Enter')
    expect_grade(page, task, not task['correct'])
    radios.nth(1).focus()
    page.keyboard.press('ArrowUp')
    page.keyboard.press('Tab')
    page.keyboard.press('Enter')
    expect_grade(page, task, task['correct'])


CHECKS = {'blanks': check_blanks, 'select': check_select, 'truefalse': check_truefalse}


def style(locator, *properties):
    return locator.evaluate('''(e, properties) => {
        const computed = getComputedStyle(e), box = e.getBoundingClientRect();
        return Object.fromEntries(properties.map(p => [p,
            p === 'width' ? box.width : p === 'height' ? box.height : computed.getPropertyValue(p)]));
    }''', list(properties))


def check_styling(page, checkpoint):
    """The checkpoint uses the book's type and palette, not Runestone's defaults."""
    page.mouse.move(0, 0)                    # a button under the pointer shows its hover color
    page.evaluate('() => document.activeElement && document.activeElement.blur()')   # and a focused one its focus color
    for task in checkpoint['tasks']:
        group = page.locator('#rs-' + task['id'])
        panel = style(group, 'background-color', 'border-top-color', 'font-family')
        assert panel['background-color'] == GREEN and panel['border-top-color'] == GREEN_BORDER, (task['id'], panel)
        assert 'Pagella' in panel['font-family']
        button = style(group.get_by_role('button'), 'color', 'background-color', 'font-family', 'height', 'border-top-color')
        assert button['color'] == OLIVE and button['border-top-color'] == OLIVE, (task['id'], button)
        assert button['background-color'] == 'rgb(255, 255, 255)' and button['height'] >= 44
        assert 'Pagella' in button['font-family']
        for index in range(group.locator('input[type=number]').count()):
            blank = style(group.locator('input[type=number]').nth(index),
                          'width', 'height', 'font-size', 'font-family', 'border-top-color', 'text-align')
            assert 60 <= blank['width'] <= 100 and blank['height'] >= 44, (task['id'], blank)
            assert float(blank['font-size'][:-2]) >= 16      # smaller type makes phones zoom in
            assert 'Pagella' in blank['font-family'] and blank['border-top-color'] == OLIVE
        for index in range(group.locator('input[type=checkbox]').count()):
            box = group.locator('input[type=checkbox]').nth(index)
            label = style(box.locator('xpath=ancestor::label'), 'height')
            assert label['height'] >= 44, (task['id'], label)
    # Wrong answers are wine on a wine tint; right answers are olive on the panel green.
    for task in checkpoint['tasks']:
        feedback = feedback_of(page, task)
        colors = style(feedback, 'color', 'background-color')
        wrong = 'alert-danger' in feedback.get_attribute('class')
        assert colors == ({'color': WINE, 'background-color': WINE_TINT} if wrong else
                          {'color': OLIVE, 'background-color': GREEN}), (task['id'], colors)
    # A visible focus ring on every kind of control.
    box = page.locator('#' + checkpoint['id'])
    for selector in ('input[type=number]', 'input[type=checkbox]', 'input[type=radio]', 'button.btn'):
        control = box.locator(selector).first
        if control.count():
            # Leave and come back with the keyboard, so the browser shows keyboard focus.
            control.focus()
            page.keyboard.press('Shift+Tab')
            page.keyboard.press('Tab')
            ring = page.evaluate('''selector => {
                const e = document.activeElement, c = getComputedStyle(e);
                return {matches: e.matches(selector), style: c.outlineStyle, width: parseFloat(c.outlineWidth), color: c.outlineColor};
            }''', selector)
            assert ring == {'matches': True, 'style': 'solid', 'width': 3, 'color': OLIVE}, (selector, ring)


def check_names(page, checkpoint):
    """Each blank is named by its sentence, with the formulas spoken, not skipped."""
    box = page.locator('#' + checkpoint['id'])
    if not box.locator('input[type=number]').count():
        return 0
    page.wait_for_function('''e => [...e.querySelectorAll('.exercise-statement mjx-container')]
        .every(m => m.getAttribute('data-semantic-speech-none'))''', arg=box.element_handle(), timeout=60000)
    page.wait_for_function('''e => [...e.querySelectorAll('input[type=number]')]
        .every(i => !i.getAttribute('aria-label').includes('\\\\'))''', arg=box.element_handle(), timeout=10000)
    count = 0
    for task in checkpoint['tasks']:
        if task['kind'] != 'blanks':
            continue
        total = len(task['blanks'])
        for index, blank in enumerate(task['blanks'], start=1):
            locator = page.locator(f'#{checkpoint["id"]}-{blank["name"]}')
            name = locator.get_attribute('aria-label')
            assert name.startswith(f'Blank {index} of {total}. ' if total > 1 else 'Fill in the blank. '), name
            assert '\\' not in name and '$' not in name and f'blank {index}' in name, name
            spoken = locator.evaluate('''i => [...i.closest('.para').querySelectorAll('mjx-container')]
                .map(m => m.getAttribute('data-semantic-speech-none').replace(/\\s+/g, ' ').trim())''')
            assert spoken and all(phrase in name for phrase in spoken), (name, spoken)
            count += 1
    return count


def check_fits(page, checkpoint, width):
    """Nothing in the checkpoint is wider than the screen."""
    box = page.locator('#' + checkpoint['id'])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (checkpoint['id'], width)
    outside = box.evaluate('''e => [...e.querySelectorAll(
            'input, button, label, [role=status], .exercise-statement, mjx-container, li')]
        .filter(n => n.getClientRects().length)
        .map(n => [n.tagName, Math.round(n.getBoundingClientRect().left), Math.round(n.getBoundingClientRect().right)])
        .filter(([, left, right]) => left < -1 || right > innerWidth + 1)''')
    assert not outside, (checkpoint['id'], width, outside[:5])
    # Feedback boxes do not let their contents spill out sideways.
    spills = box.evaluate('''e => [...e.querySelectorAll('[role=status]')]
        .filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.id)''')
    assert not spills, (checkpoint['id'], width, spills)


def answer_everything(page, checkpoint, wrong):
    """Put the longest feedback on screen: every blank wrong and every box ticked, or all right."""
    for task in checkpoint['tasks']:
        group = page.locator('#rs-' + task['id'])
        if task['kind'] == 'blanks':
            for blank in task['blanks']:
                value = max(blank['hints'], key=lambda v: sum(map(len, blank['hints'][v]))) if wrong and blank['hints'] \
                    else Fraction(UNLISTED) if wrong else blank['answer']
                page.locator(f'#{checkpoint["id"]}-{blank["name"]}').fill(number_text(value))
        elif task['kind'] == 'select':
            for index, option in enumerate(task['options']):
                group.get_by_role('checkbox').nth(index).set_checked(wrong or option['correct'])
        else:
            group.get_by_role('radio').nth(0 if task['correct'] != wrong else 1).check()
        grade(page, task)
        expect_grade(page, task, not wrong)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--site-root', type=Path, default=ROOT / 'output/web',
                        help='Built or downloaded published website directory')
    parser.add_argument('--screenshot-dir', type=Path, help='Save a picture of each checkpoint here')
    parser.add_argument('--only', choices=sorted(CHECKPOINTS), action='append',
                        help='Check just this checkpoint (may be repeated)')
    args = parser.parse_args()
    assert set(CHECKPOINTS) == set(MODELS)
    rng = random.Random(53)
    known_ids, in_source = source_ids()
    assert in_source == set(CHECKPOINTS), in_source ^ set(CHECKPOINTS)   # none unchecked, none missing
    checkpoints = [read_checkpoint(ident, known_ids) for ident in (args.only or CHECKPOINTS)]
    print('PASS: each checkpoint is the last item of its subsection, states its givens, and cites existing results', flush=True)
    for checkpoint in checkpoints:
        compare_with_model(checkpoint, rng)
    parts = sum(len(c['tasks']) for c in checkpoints)
    print(f'PASS: all answers, choices, and true/false verdicts in {len(checkpoints)} checkpoints ({parts} parts) '
          'agree with exact arithmetic on sample matrices and vectors', flush=True)

    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(args.site_root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    packages = ROOT / '.cache/figure-theme/node_modules'

    def route_request(route):
        url = urlsplit(route.request.url)
        mapping = [(r'/npm/mathjax@[^/]+/(.+)', packages / 'mathjax'),
                   (r'/npm/@mathjax/mathjax-pagella-font@[^/]+/(.+)', packages / '@mathjax/mathjax-pagella-font')]
        for pattern, folder in mapping:
            match = re.fullmatch(pattern, unquote(url.path))
            if match:
                path = (folder / match[1]).resolve()
                if path.is_relative_to(folder.resolve()) and path.is_file():
                    route.fulfill(path=str(path))
                    return
        route.abort()

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
            context = browser.new_context()
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.route('https://**/*', route_request)
            base = f'http://127.0.0.1:{server.server_port}'
            named = 0
            for checkpoint in checkpoints:
                box = open_checkpoint(page, base, checkpoint, 1280)
                number = check_placement(page, box, checkpoint)
                for task in checkpoint['tasks']:
                    CHECKS[task['kind']](page, checkpoint, task)
                named += check_names(page, checkpoint)
                for wrong in (True, False):
                    answer_everything(page, checkpoint, wrong)
                    check_styling(page, checkpoint)
                for width in (375, 820):
                    box = open_checkpoint(page, base, checkpoint, width)
                    check_fits(page, checkpoint, width)
                    for wrong in (False, True):
                        answer_everything(page, checkpoint, wrong)
                        check_fits(page, checkpoint, width)
                    if args.screenshot_dir:
                        args.screenshot_dir.mkdir(parents=True, exist_ok=True)
                        box.screenshot(path=str(args.screenshot_dir / f'{checkpoint["id"]}-{width}.png'))
                print(f'PASS: Checkpoint {number} {checkpoint["title"]} ({checkpoint["page"]}.html): '
                      'grading, targeted hints, retries, keyboard, styling, phone and tablet layouts', flush=True)
            unexpected = [e for e in errors if not any(known in e for known in KNOWN_ERRORS)]
            assert not unexpected, unexpected[:3]
            print(f'PASS: rendered math everywhere, {named} blanks named with their formulas spoken, no script errors '
                  'from the checkpoints', flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
