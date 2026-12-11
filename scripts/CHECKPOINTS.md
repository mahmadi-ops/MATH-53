# Checkpoints

A checkpoint is a numbered, self-checking question placed at the end of a
subsection. It describes a matrix or some vectors without giving their entries
and asks what must follow. The reader opens it, answers, and selects *Check Me*;
Runestone grades the answer in the browser. Nothing is sent to a server, so the
checkpoints work on GitHub Pages. One checkpoint is of another kind: the second
one of Section 7.4 gives a change of basis matrix and the vectors of one basis,
and asks for the vectors of the other.

| Checkpoint | Section | End of subsection | Parts |
| --- | --- | --- | --- |
| `ck-new-right-hand-side` Solutions for a New Right-Hand Side | 2.3 | `subsec-structure-of-solutions` | fill-in, select-all |
| `ck-one-relation` What One Relation Tells You | 2.5 | `subsec-independence-challenge` | fill-in, select-all |
| `ck-rank-without-entries` Rank and Nullity Without the Entries | 5.3 | `subsec-rank-nullity` | fill-in, select-all |
| `ck-det-without-entries` Determinants Without the Entries | 6.3 | `subsec-det-computations` | fill-in, fill-in, true/false |
| `ck-coordinates-without-vectors` Coordinates Without the Vectors | 7.4 | `subsec-coordinates` | fill-in, fill-in, select-all |
| `ck-basis-from-change-of-basis` Finding a Basis from Its Change of Basis Matrix | 7.4 | `subsec-change-of-basis-rn` | fill-in, fill-in |
| `ck-powers-without-matrix` Powers Without the Matrix | 8.1 | `subsec-eigenvalue-definition` | fill-in, select-all |
| `ck-shape-orientation` Redesign the Transformed Cube | 10.4 | `subsec-qr-geometry` | fill-in, fill-in, fill-in, fill-in |

## How one is written

Each checkpoint is an inline `<exercise>` with an `<introduction>` that states
the givens and one `<task>` per part. An inline exercise is numbered with the
figures, examples, and theorems of its chapter, so adding one moves every later
number in that chapter up by one. Cross-references follow automatically.

- **The xml:id begins `ck-`**, and so does each task's. The styling in
  `assets/custom.css` and the blank names in `assets/custom.js` are tied to that
  prefix; a checkpoint with another id would appear in Runestone's default colors.
- **Fill-in.** Every `<fillin>` has `mode="number"`, an `answer`, and a `name`
  that is unique within the checkpoint, matched by one `<evaluate name="...">`.
  Blanks in different parts of one checkpoint would otherwise share an id. In each
  `<evaluate>` the first `<test correct="yes">` holds the answer, the middle tests
  hold the wrong answers worth a targeted hint, and the last test accepts any
  number (`<numcmp min="-1000000" max="1000000" />`), so no wrong answer is left
  without a hint. Feedback for a correct blank starts with "Yes", not "Correct":
  Runestone already says "Correct:" to screen readers.
- **Select-all.** `<choices multiple-correct="yes">`. Runestone explains only the
  options the reader ticked, so each `<feedback>` names its own option and says
  whether it must hold or need not, with a counterexample for the second kind.
- **True/false.** A `<statement correct="yes|no">` and a `<feedback>` that opens
  with "True." or "False.", as in the true/false examples.
- Keep feedback narrow enough for a phone: no displayed matrix wider than about
  six short columns.

In print the questions appear with blanks; select-all and true/false parts show
their answers, and the explanations are web-only.

## Checking

```sh
pretext build web --no-generate
python3 scripts/check-checkpoints.py
```

The script recomputes every answer with exact arithmetic on sample matrices and
vectors that satisfy each checkpoint's givens (including the counterexamples
quoted in the feedback), compares the result with the source, and then answers
every part in Chromium: right, wrong in each targeted way, wrong in an
unlisted way, empty, and with the keyboard alone. It also checks the book
styling, the accessible names of the blanks, and the layout at 375 and 820
pixels. `--only ck-...` checks one checkpoint; `--screenshot-dir DIR` saves
pictures.

A new checkpoint needs an entry in `CHECKPOINTS` and a model function in that
script; the script fails if the source has a `ck-` exercise it does not know.
