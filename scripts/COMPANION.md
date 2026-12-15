# The learning companion

A "Learning companion" button in the lower-right corner of every page of the
complete book (`full/`). It opens a panel beside the text (a column next to
the book on a wide screen, a sheet at the bottom on a phone). Nothing typed is
sent anywhere, and there is no account, key or sign-in: everything runs in
the reader's browser. The companion never composes an answer of its own. It
shows the notes, the hints and questions written for the notes, and the
results of exact arithmetic.

**Status (December 2026): a prototype.** It is in the complete book only. The
search covers Chapters 1 to 10, the whole book. The teaching content (hints,
quiz, misconceptions, connections, prerequisites, applications, Predict–
Explore–Explain activities) exists for every chapter, as a **draft for the
author to review** (`scripts/companion/content/ch1.toml` to `ch10.toml`;
Chapter 3 was written first, and corrected after a review). The student
notes, the handouts and the projects do not have the companion.

## What it does

The panel has nine modes. The first two need the search by meaning (the
model below); the others work without it.

| Mode | What the student gets |
| --- | --- |
| **Ask a question** | The three parts of the notes that answer it best (definitions, theorems, remarks, proofs, paragraphs, and the authored misconceptions and applications), then up to two worked examples on the same idea. |
| **Find a similar example** | The three examples of the notes most like the pasted problem. |
| **Give me a hint** | Finds the closest worked example and gives its two hints, one at a time, with five minutes to think between them; then the worked example itself. Hints already given for a problem come back when the student returns to it. The five minutes are a nudge, kept in the browser: a student who clears the browser's storage starts again, so the delay is not enforced. Examples without authored hints get two hints built from the ideas they refer to. |
| **Test my understanding** | *Concept questions* (multiple choice, with feedback on every choice and the parts of the notes to review after a wrong answer). The choices are shuffled each time a question is shown (and kept in place while the student tries again), as are those of the predictions and follow-up questions of Predict–Explore–Explain: `site/shuffle.js` gives each shown choice its index in the content, and the check, the feedback, the reveal and the record all go by that index. The topics are grouped by chapter, with "All of Chapter N" for each, and the chapter being read is chosen at first. The next question depends on the last answer: a right answer leads to its follow-up, a wrong one to an easier question on the same topic; questions on the section being read come first. *Practice problems*: made up at random, 23 kinds grouped by chapter (row reduction, solving systems, span, independence; the matrix of \(T\), images, one-to-one and onto, linear or not, rotations/reflections/projections/shears, the range; products, inverses; rank and bases of Col A and Nul A; determinants and their rules; coordinates and change of basis; eigenvalues and diagonalization; steady states; projections, Gram–Schmidt, least squares), and checked exactly, with the answer on request. An answer that cannot be read (say, a matrix with a missing entry) is reported as a format problem and not counted. The session score and the history count first attempts; a question or problem answered right after a wrong first attempt (without revealing the answer) is recorded separately as corrected. The history keeps three things apart for each question: the first attempt, where the student stands now (right after a correction), and whether the right answer was revealed. What comes next follows where the student stands now: an answer put right without revealing it leads to the question's follow-up, as a right first answer does, while the first-attempt score is unchanged; a revealed or still wrong answer leads to an easier question on the topic. *Start again* resets the questions and the session score. *Counterexamples* (below): twenty false claims, two per chapter, each refuted by a construction of the student's own, checked exactly, condition by condition. *Construct an example*: the reverse of a calculation, fifty-four tasks: four pilots and one for each other topic outside the applications (see below). Hints are free; what is answered after one, or after feedback on earlier tries, is recorded as done with help, apart from independent evidence. |
| **Help me visualize** | The figures of the notes that match (with their text descriptions, and the interactive ones playable in the panel); **Predict, explore, explain** (below); and an explorer of \(T(\vec x) = A\vec x\) for the student's own matrix (up to \(3 \times 3\)), with a description in words of its range, pivots, and whether it is one-to-one or onto. The matrix and the input go to the explorer exact (`1/3`, not `0.3333`; `explorerParam`, `explorerVector` in `engine.js`), and the explorer finds rank, range and null space with exact fractions, rounding only to draw (December 15, 2026: before, `[1/3 1/2; 2/3 1]` was drawn as onto and `[1/100000 0; 0 1]` as singular). Its labels never show a nonzero coordinate as 0 (`b = (0.00001, 1)`, not `(0, 1)`), and show an exact zero as 0 (see `assets/demos-manim/README.md`). |
| **Connect the concepts** | For a definition, theorem or remark: the authored equivalences ("One-to-one, in five ways") and what it builds on, what uses it and which examples use it, from the cross-references of the notes, as lists with links (the small map of the same connections was removed on December 14, 2026: it added nothing the lists do not say). |
| **Check my work** | Exact checks, with fractions, grouped by chapter (the chapter being read chosen at first): a row reduction step by step (it checks that each matrix is row equivalent to the one before, so it finds the first arithmetic slip, and that the bar of an augmented matrix stays where it is in every step, and names the row operation of each step when it is a single elementary operation or several replacements using one unchanged row, as the book writes them; a step that combines operations is called correct but not elementary), a reduced row-echelon form, a solution of a system (particular solution and directions), a matrix–vector product, the matrix of a linear transformation from its formula (and whether the formula is linear at all), one-to-one and onto, a claim about every matrix of one size (refuted with a counterexample when it is false), a vector in a span, linear independence, a product of two matrices, an inverse, bases of Col A and Nul A, a determinant, coordinates relative to a basis, an eigenvector, a diagonalization, a steady state of a Markov chain, an orthogonal projection, a Gram–Schmidt computation, and a least-squares solution. |
| **Review prerequisites** | For each section of the book, grouped by chapter: what it builds on, with why (authored), and the earlier parts it refers to (from its cross-references). |
| **My study** | An overview of progress (a ring of the topics by state and a bar per chapter), then the **mastery map** (below): every topic as not started, review next, developing or demonstrated, with the evidence in words and a suggested next step; the answers behind it (right at the first attempt, missed at the first attempt, corrected later; practice results), folded away; the Predict–Explore–Explain activities done (with a button to do one again); the problems hints were asked for; and saved results. Kept in the browser (`localStorage`) and cleared with one button. |

### Predict, explore, explain

An activity in "Help me visualize" (the activities of the section being
read come first) has three steps.

1. **Predict.** A multiple-choice question about what will happen, for
   instance *as \(k\) varies, what happens to the area of the image of the
   unit square under the shear \(T(x, y) = (x + ky, y)\)?* The picture is
   not shown until the prediction is locked in.
2. **Explore.** Sliders change a family of \(2 \times 2\) matrices. The
   picture is one of three kinds: the unit square, its image and the
   columns (with, if the activity asks, the image of the whole grid, which
   is the coordinate grid of the columns); the row picture of a system, one
   line per equation and the solution; or a plain plane. On it, the lines,
   points and vectors the activity adds (a mirror line, Col A and Nul A, a
   target \(\vec b\), a vector \(\vec x\) and its image, the steps
   \(\vec S_0, \vec S_1, \ldots\) of a Markov chain). Beside it, the same
   in words: the matrix, the columns, the area or the determinant (with the
   orientation), lengths, the angle between the columns, whether the square
   is flattened (and so whether the transformation is one-to-one and onto),
   the solutions of the system, where \(\vec x\) goes (and whether it is a
   multiple \(\lambda\vec x\)), how far a combination is from its target,
   \(\vec b - \vec b_\parallel\) and its angle to the line, the first steps
   of a Markov chain and its steady state. The view is fixed for the whole
   range of the sliders, so the picture does not rescale as they move. The
   next step opens once a slider has moved.
3. **Explain.** Whether the prediction matched, with feedback written for
   the choice made; a box for the student's own explanation (optional, kept
   on the page only, never saved or sent); then the authored explanation,
   where it is in the notes, and a follow-up question (*does preserving area
   imply preserving lengths?*).

A prediction is a guess made before looking, so it is not counted as right
or wrong: My study lists how often each activity was done and how often the
prediction matched. The follow-up question counts like a concept question,
under the activity's topic. There are 14 activities, all drafts:

| Chapter | Activities |
| --- | --- |
| 1 | How many solutions can a system have? (two lines, \(x + 2y = 3\) and \(2x + ky = c\)) |
| 2 | Can a combination \(s\vec u + t\vec v\) reach \(\vec b\)? |
| 3 | Where the unit square goes (3.1); when \(\begin{bmatrix} 1 & k \\ 1 & 1 \end{bmatrix}\) flattens it (3.2); what a shear, a rotation and a reflection keep (3.3) |
| 4 | Does the order of a rotation and a shear matter (\(RS\) or \(SR\))? |
| 5 | Which moves as \(k\) changes: \(\operatorname{Col} A\) or \(\operatorname{Nul} A\)? |
| 6 | Scaling a row: what happens to the area (and the sign of the determinant)? |
| 7 | Coordinates of \(\vec x\) in a new basis, on its coordinate grid |
| 8 | Which directions does \(A\) only stretch (eigenvectors)? |
| 9 | Where does a two-state Markov chain settle? |
| 10 | The closest point on a line (orthogonal projection) |

Every claim in them was checked numerically at every setting of the sliders
(December 12, 2026).

### Construct a counterexample

The third kind of practice in Test my understanding. Each task shows a
**false claim** ("For square matrices, \(AB = 0\) implies \(BA = 0\)"),
**what to construct** (two nonzero \(2 \times 2\) integer matrices with
\(AB = 0\) and \(BA \neq 0\)) and, on request, an indirect **hint**. The
student types the matrices and vectors as everywhere else in the companion
(`[1 2; 3 4]`, `(1, 2, 3)`, or the matrix editor, which opens at the size
the task asks for), a formula as `T(x, y) = (x + xy, y)`, polynomials as
`1 + x, x, x^2`; the network of the PageRank task is entered with check
boxes. There are two tasks per chapter (the menu is grouped by chapter and
opens at the chapter being read, on a claim not refuted yet).

**Any construction that works is accepted**, not only the one the author had
in mind. Each task is a list of conditions (`site/construct.js`), checked
with exact fractions in the browser, and a construction is a counterexample
exactly when all of them hold. The feedback lists every condition as held
(✓) or not (✗), in words and with the student's own numbers: "✗ \(AB =
\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}\), which is not the zero
matrix". When the construction is accepted, the companion says why it
refutes the claim, with the places in the notes, and offers another claim.

- A construction that **cannot be read** (an empty field, a matrix of
  another size, a fraction where the task asks for integers, a term the
  formula may not have) gets a message about what was typed; nothing is
  judged and nothing is recorded.
- A construction that **fails a condition** is part of the search: it is
  never counted as a mistake. My study lists the claims tried, and at which
  try each was refuted.
- The **sample answer** and its note (`sample`, `sample_note` in the content
  file) are for the instructor and the tests. They are not in what the
  browser downloads, and the companion never shows an answer to these
  tasks: the claim, the task, the hint, and the conditions that fail are
  what the student gets.
- Where a task says "explain" (why a sum is not diagonalizable), no written
  explanation is read: the companion computes what the explanation rests on
  (the dimensions of the eigenspaces) and gives the explanation once the
  construction is accepted.

The tasks come from the "Construct a counterexample" bank of December 13,
2026, checked against the notes and adapted to them: the damped PageRank
matrix is written \(T = \tfrac12 H + \tfrac16 B\) with the notes' matrix of
ones \(B\) and damping factor \(\alpha\) (Section 9.4); the feedback of
the Chapter 1 tasks speaks of pivots and free variables, not of rank; every
theorem, definition, remark, example and figure named exists in the book.

**Corrections of December 13, 2026** (from the review of commit 1e59a38):

- *The order of the arguments* (`cx3-not-identity`). `T(y, x) = (x + xy, y)`
  with \((1, 0)\) and \((0, 1)\) was accepted: the checker read \(x\) as
  the first coordinate whatever the head of the formula said. Under
  `T(y, x)` the first coordinate is \(y\), so \(T(1, 0) = (0, 1)\). A
  formula that declares its variables must now declare exactly `x, y`, in
  this order; anything else (`T(y, x)`, `T(x, x)`, `T(x)`) is a format
  message that says what to write, and is not a try. A formula without a
  head, `(x + xy, y)`, is still read with \(x\) first.
- *A condition that is not checked.* A condition can rest on another one:
  the PageRank of a network is computed only for a network the task allows.
  With a dangling page a column of \(H\) is \(\vec{0}\) and
  \(T = \tfrac12 H + \tfrac16 B\) is not stochastic, and the companion
  used to show \(T(\tfrac13, \tfrac13, \tfrac13)\) for it as if it were a
  probability vector. Such a condition is now neither held nor failed: it
  is marked "–", *not checked*, with the reason, and nothing is computed
  (`pending: true` in `construct.js`). The same mark is used in
  `cx8-same-charpoly` when a matrix does not have the characteristic
  polynomial asked for.
- *Wording* (`cx8-diagonalizable-sum`). The sample matrices share the
  eigenvector \(\vec{e}_1\), so the explanation no longer says that the
  eigenvectors of \(A\) and \(B\) differ and that the sum keeps neither
  set; it ends: "Although both matrices have a basis of eigenvectors, their
  sum need not have a basis of eigenvectors."

### Construct an example

The reverse of a calculation: instead of finding the eigenvalues of a
matrix, the student designs a matrix with given eigenvalues. A fourth kind
of practice in Test my understanding, with the interface of the
counterexamples (the task, an optional indirect hint, the fields, a check
that reports every condition, the explanation and the places in the notes
once it is accepted); there is no claim, since the requirements are true.
Every construction that meets the conditions is accepted. Four pilot tasks
(December 13, 2026), `kind = "example"` in the content, ids `exN-…`:

| Task | What is asked | Conditions, checked exactly |
|---|---|---|
| `ex1-two-free` (Ch. 1) | A consistent system of three equations in four unknowns, with exactly two free variables and no two proportional coefficient rows | every pair of coefficient rows has two pivots; the system is consistent; the coefficient matrix has two pivots. The solutions are shown, with two parameters |
| `ex5-square-zero` (Ch. 5) | A \(4 \times 4\) integer matrix of rank 2 with \(A^2 = 0\) | rank 2; \(A^2 = 0\). The explanation says why \(\operatorname{Col} A = \operatorname{Nul} A\), and both are shown for the student's matrix |
| `ex8-eigen-design` (Ch. 8) | A \(3 \times 3\) integer matrix with eigenvalues 1, 2, 3, neither upper nor lower triangular, with \((1, 1, 1)\) an eigenvector for 2 | the characteristic polynomial is \(\lambda^3 - 6\lambda^2 + 11\lambda - 6\), coefficient by coefficient (no eigenvalue is computed in decimals); a nonzero entry above the diagonal and one below; \(A(1, 1, 1) = (2, 2, 2)\) |
| `ex10-plane-projection` (Ch. 10) | A \(3 \times 3\) rational symmetric matrix of rank 2 with \(P^2 = P\) and \(P(1, 1, 1) = \vec{0}\) | \(P^2 = P\); \(P^T = P\); rank 2; \(P(1, 1, 1) = \vec{0}\). Only one matrix meets them, \(I - \tfrac13 B\); it is still checked by conditions |

**Fifty more (December 14, 2026)**: one for each topic that had no
construction task, medium and hard, none on an application topic (the
applications of Chapter 9 and of the application sections, such as
interpolation, volumes by determinants and computer graphics, have none).
They were written as a PDF first and reviewed twice before going in; the
changes of the reviews are in. What every one of them keeps to:

- `success` ships to the browser with the task, so it holds for every
  accepted answer and quotes no sample (tested by `content-test.py`).
  What depends on the student's answer is computed from it and shown with
  the verdict, as `facts`: the meeting points of the student's three lines,
  the direction of the rows read from the student's matrix, the point
  after the first shear, the weighted row sums, the row dependence that
  is not zero on \(\vec{c}\), and so on.
- Integers where the task asks for them are read as integers: a fraction
  there is a format message, not a condition (as for the counterexamples).
  Fractions are allowed where the answer needs them (rotations and
  reflections, shear factors, polynomials, an eigenvector, coordinates).
- A condition that rests on another is not evaluated when that one fails
  (`notChecked`): the types of two elementary matrices, the coordinates
  relative to a set that is not a basis, the change-of-basis matrix of two
  sets that are not bases, a coordinate on the zero vector, the
  Gram–Schmidt vector \(\vec{w}_2\) when \(\vec{a}_1 = \vec{0}\).
- A task whose answer has a number of vectors that is part of the answer
  (a basis of a subspace given by four spanning vectors) reads any number,
  and no format message gives the number away.
- The instructor's sample and its note stay in `content/chN.toml`, with
  remarks that are not for students (a linear functional, the cross
  product of Section 6.4, which the course plan skips, the complete family
  of answers \(A = UMU^T\)).

Three suggestions of the second review were not taken: the direction of
the rows in `ex2-solutions-decide-rows` is computed from the student's
matrix rather than written into the explanation; the cross product and
"linear functional" stay in instructor notes; and a prediction step before
`ex3-pivots-one-three` would need a new kind of step in the interface,
left for a separate decision.

### A picture of an accepted construction

For six counterexamples, once a construction is accepted the student may
ask for a picture of it ("A picture of my counterexample"); it is optional,
and drawn from the numbers typed (`site/figures.js`). The picture explains
the check and never decides it: it is offered only after the exact check
accepted the construction, and it says so.

| Task | The picture |
|---|---|
| `cx2-common-span` | In \(\R^3\): the two planes, the four generators, the line where the planes meet, and the student's \(\vec{b}\) on it |
| `cx3-onto-dependent` | Two panels. Inputs, \(\R^3\): \(\vec{u}\), \(\vec{v}\), their difference and the line \(\operatorname{Nul} A\). Outputs, \(\R^2\): the one output \(T(\vec{u}) = T(\vec{v})\) |
| `cx5-same-nul` | Two panels. Inputs: the common null line. Outputs: the planes \(\operatorname{Col} A\) and \(\operatorname{Col} B\), and the line where they meet |
| `cx6-area-length` | The unit square and its image, with the exact area and the squared lengths of the two columns |
| `cx9-no-convergence` | The three states with the probability of each move; and the triangle of probability vectors with the orbit \(\vec{v}, T\vec{v}, T^2\vec{v}\) and the steady state |
| `cx10-oblique-projection` | \(\vec{b}\), \(P\vec{b}\), the residual, the line \(W\), and beside the slanted residual the perpendicular from \(\vec{b}\) to \(W\) |

How it is made:

- **From the student's numbers, exactly.** `figureOf(id, values)` reads the
  typed values again and computes with fractions: the equation of each
  plane, the direction of the common line, the foot of the perpendicular.
  The numbers in the description are exact; only positions are rounded.
  A length is written without its radical only when that is exact
  (`exactRoot`): whether a number is a perfect square is decided on whole
  numbers of any size (`wholeRoot`, with BigInt), for the numerator and the
  denominator of a fraction separately; otherwise the radical stays. Until
  December 13, 2026 the test was made in floating point, which cannot tell
  10000000000000001 from 10000000000000000: for
  \(A = \begin{bmatrix} 100000000 & 99999999 \\ 1 & 1 \end{bmatrix}\) the
  length of the first column was given as 100000000. Floating point is
  used for the positions in a drawing, and for nothing that is shown as a
  number.
- **Domain and codomain apart.** Each panel is one space, with its heading
  ("Inputs: \(\R^3\) (the domain)"); inputs and outputs are never drawn in
  the same axes.
- **With the infrastructure of Predict, explore, explain.** The drawings
  use the same canvas (`makeCanvas` in `explore.js`): an SVG with typeset
  names laid over it, measured and kept inside the picture, and the same
  name cache (`nameCache`). A picture of \(\R^3\) has no perspective and
  is turned with a slider (arrow keys work), starting from the angle at
  which no plane is seen edge-on.
- **A text equivalent.** Under the picture, "What the picture shows, in
  words": the same facts as [term, line] pairs with the exact numbers, each
  with a plain-text twin. The drawings themselves are hidden from screen
  readers.
- **Safe fallbacks.** A picture is never worth an error: values that cannot
  be read, a degenerate construction, or a number that is not finite give
  no picture, and the companion says that none could be drawn.
- **On a phone** the panels are one under the other; from 760 px, two
  panels are side by side.

### The mastery map

My study opens with an overview, **My linear algebra journey** (December
14, 2026): a ring of the topics by state with its legend and counts
(*Retained*: demonstrated and kept; *Demonstrated recently*; *Developing*;
*Not started*; "Review next" is counted with Developing there, and the list
below still names it), and a bar for each chapter, "retained or
demonstrated / total", under a short name (Linear systems, Vectors,
Transformations, Matrix algebra, Subspaces, Determinants, Vector spaces,
Eigenvalues, Applications, Orthogonality). One column in the side panel and
on a phone; two, chapters 1 to 5 then 6 to 10, when there is room. The ring
and the bars are hidden from screen readers, which get the same counts and
fractions as text; no percentages. Below it, the map of the topics of the
chapters that have teaching content: one group per chapter, folded, with
the counts in its heading; the chapter being read is open,
and inside a chapter the topics are listed by section. Each topic is in one of four states, shown as a
meter of three segments, a word, and the evidence in a sentence ("3
answers: 2 right at the first attempt (1 on a harder question); 1 missed at
the first attempt, and put right later. Last answered 3 days ago."):

| State | Meter | When |
| --- | --- | --- |
| Not started | empty, dashed | no answer on the topic yet |
| Review next | 1 segment, wine | a missed first attempt, and either the latest answer was missed (and not put right) or the misses come close to outweighing the rest (a weighted total of 0.25 or less; a miss put right counts as half a miss, so one right answer and one miss put right is Developing) |
| Developing | 2 segments, mustard | answered, but not yet right at the first attempt on enough different questions or problems, or not yet on a harder (level 2) one |
| Demonstrated | 3 segments, olive | right at the first attempt, **without help**, on at least three different questions or problems (on both, for a topic with only two; a topic with one question cannot be demonstrated, and says so), a harder one among them (a harder question, or a construction accepted at the first try without a hint), and the latest answer right; marked *kept* once such answers are a week or more apart, *shown recently* before that |

So a topic never tried is never confused with a weak one. Above the map: the
overview, and a **suggested next step** (December 14, 2026, after the live
review: it promises only what can be opened in the tab. It counts the
topic's concept questions not yet asked in this tab, new ones apart from
ones answered in an earlier session, and its practice, constructions and
activities not done: "two new concept questions" only when two are left,
"the one new concept question left" when one is; with none left, it says
so, offers the topic's other work and the notes, and a button that asks
its questions again on purpose, named as a repeat; it never opens another
topic. The quiz at the end of a topic's questions does the same, instead
of offering only to start again, and asks new questions before ones
answered in an earlier session), looked for in
this order: a topic to review in the chapter being read, then in another
chapter (with the part of the notes to read, then two concept questions); a
topic of the section being read not yet started; a developing topic of the
chapter being read (a harder question, a practice problem, or a
Predict–Explore–Explain activity not yet done); a topic of that chapter not
yet started; a developing topic elsewhere; a topic not started elsewhere;
and when everything is demonstrated, the topic answered longest ago, to
check that it has stayed. Notes on a topic
say when it is *improving* (the last two answers right after a miss), when
it was *shown before, but a while ago*, and what it needs next (*a harder
question*, or *more questions or problems, different from the ones
answered*).

**The estimate** (`site/mastery.js`) uses the evidence the review asked for:
independent attempts, difficulty, improvement and recency. The evidence is a
set of different items, each counted once: a concept question or follow-up
question (by its id, however often it is asked again, since a repeat can be a
remembered answer; a repeat says only where the student stands now), or a
practice problem (each one is made up at random, so each is a new item), or
a construction, a counterexample or an example (counted once, as a harder
item, when a construction is first accepted; constructions that fail a
condition are trial and error, and count neither for nor against). An
item counts by its first attempt: right alone +1 (+1.5 for a harder one),
right with help +0.5, missed −1 (−0.75 for a harder one), and +0.5 if a
missed item is put right later without its answer having been revealed.

**Help is kept apart from independent evidence** (December 13, 2026).
Asking for a hint is free; trying a construction again after the
companion's feedback is how a construction is found. Neither is ever a
penalty, and neither is taken for an independent demonstration:

| How it was reached | What is recorded | In the map |
|---|---|---|
| Right at the first attempt, no hint open; a construction accepted at the first readable try, no hint | independent evidence | counts toward Demonstrated |
| Right at the first attempt with the hint open | right with a hint | progress (+0.5); the companion offers a different question on the topic |
| A construction accepted after the hint, or after feedback on earlier tries | completed with a hint / after feedback, with the number of tries | progress (+0.5); never a miss |
| Missed, then right after the feedback | corrected | the miss, and +0.5 |
| Right after the answer was revealed | reviewed | no evidence |

The first-attempt accuracy of the quiz is kept as it was (a right first
answer counts as right at first, hint or not: the session score and "Right
at first" in My study); how many of those had a hint is shown beside it. An
item done with help is set aside when the label is judged: Demonstrated
asks for the other items of the topic, answered alone (at least two
different ones, a harder one among them when the topic has one). So a
hint never lowers a state; and a topic whose only harder item was done
with help stays Developing, saying that it has no other question yet on
which to show it without help, until more questions are written. The
suggested next step skips such a topic. Each hint button says this before
it is pressed.

What is stored (`site/study.js`, in this browser only): for each question,
a permanent record of its first attempt (`first`: when, right or missed,
with its hint open or not, and then when it was put right later or its
answer revealed), and when its hint was first opened (`hinted`); for each
construction, when its hint was first opened, whether it was open at the
first acceptance, and how many readable constructions had been checked by
then.

**The first attempt is kept for good** (December 13, 2026, review of
296e4cf). The log of answers holds the latest 600 only. The map used to
read the first attempt at a question from that log, so once it had left
the log, the same question answered again was read as answered for the
first time: a right answer with a hint, or a miss, became a right answer
given alone, and a topic could go from Developing to Demonstrated. The
record `first` is now written once, at the first answer, and never changed
by a later one; `mastery.js` judges by it (`firstAttempts`) and reads the
log only for what came later (each log entry says whether it is a first
attempt, `f: 1`, or a repeat, `f: 0`). A history saved before this record
existed is completed when it is loaded, from what it does keep for good:
the correctness of the first attempt (`answered`), its hint (`assist`),
`revealed`, `current`; the log's earliest entry for a question is taken
for its first attempt only when it agrees with `answered`. Where the time
of a first attempt is no longer known, it is dated by its topic's last
answer, as before.

**A hint opened is written at once** (same review). Whether a question's
hint was open used to be kept only while the question was on the screen:
open the hint, go to another mode or section or reload, and the question
came back with a fresh hint button, its answer recorded as given alone.
Opening a hint now writes `hinted[id]` immediately, as constructions
already did. When the question comes back, its hint is shown as already
opened, with a line saying that the answer is recorded as given with a
hint; `recordQuiz` itself reads that record, whatever the page passes it.
After a right answer with a hint, the next question is a different one on
the topic. A hint opened after the first answer changes nothing in the
record of that answer. A construction that cannot be read is never a try. A task completed
again adds nothing. An older history still loads: where a question has a
hint and the record does not say whether it was used, and for a
construction accepted at its first try, the evidence says "assistance
unknown" and counts as it did; a construction accepted at a later try is
known to have followed feedback. Demonstrated needs, as
well as the weighted total (2.5, or 5/7 of the most a topic's items can
score when that is less: three items right today score 3.5 and stay above
2.5 for about ten days, and a topic with two items is given the same
allowance; before December 13, 2026 it was asked for its full score, which
the weights left minutes after the second answer), right first attempts on
at least three different items (two
for a topic that offers only two), so the same question answered twice is
never enough, and a single question never is; and retention is told apart from a first
success: a topic is *kept* only when right first attempts on different items
are at least a week apart. Each is weighted by its age: full
weight today, half after 21 days, never below 0.35, so an old topic drifts
back to developing until it is checked again. Demonstrated needs a weighted
total of at least 2.5. The evidence comes from the concept questions, the
follow-up questions of Predict–Explore–Explain (counted as harder) and the
practice problems, mapped to topics by `practice` in the content file (a
rotation problem counts for Rotations only). Predictions do not count, and
neither do hints. Answers are logged with their time (the last 600, in the
browser); answers recorded before the log existed still count, dated by
their topic's last answer. **These weights are a first choice, not a
validated model**, which is why the map shows states and evidence, never a
percentage. They could be checked against students' later results before
they are trusted further.

### Feedback, said once (December 13, 2026)

- **Concept and follow-up questions.** The authored feedback begins with
  "Right" or "Not quite", so the verdict takes that word and the feedback in
  one sentence ("✓ Right (Definition 1.5).", "✗ Not quite: …"; with a hint,
  "✓ Right, with a hint: …"); `verdictParts` in `core.js`. "Recorded in My
  study as corrected" comes after the verdict, and "Show the right answer"
  puts "The right answer: …" above the buttons and removes "Try again".
- **Practice problems with several conditions** (a steady state, a span,
  independence, a projection, Gram–Schmidt): the engine marks each
  condition ✓ or ✗; the page shows a short verdict and the conditions as the
  list the constructions use (`practiceVerdict` in `modes.js`), instead of
  one bold line starting "✗ ✓".
- **Rounded decimals.** Decimals are read exactly, so a rounded value is
  never equal to the answer. When a wrong answer has a decimal with three or
  more digits after the point (`ROUNDED` in `core.js`; in Check my work only
  in the fields labelled "Your …"), a line says so and asks for fractions.
- **Engine wording.** The TeX thick space is written `\\;` in the source
  (a bare `\;` in a JavaScript string is a semicolon: "[v₁;v₂ | b]" was shown
  in six answers and messages); characteristic polynomials and combinations
  are written as the notes write them, "λ² + λ − 12 = (λ − 3)(λ + 4)",
  "−2v₁ + v₂"; number agreement ("1 entry", "Vectors 1 and 2 are not…", "it
  forms a basis"); a wrong answer about independence says "✗ You answered
  that the set is independent; it is linearly dependent".

### Typing matrices: text or the matrix editor

Every matrix field (practice answers, the checks, the explorer) takes plain
text, as before: `[1 2 | 3; 0 1 | 4]`. Under each one, **Use the matrix
editor** opens a grid instead, which is easier on a phone or a tablet: rows
and columns from 1 to 6 (3 in the explorer), a box for an augmented matrix
(a bar before the last column), fractions and decimals typed in a cell as in
the text (`3/4`, `-0.5`), and arrow keys and Enter to move between cells.
The grid writes the text into the field, which stays visible (read-only
while the editor is open), so the student always sees what will be checked.
An entry not yet filled in is written `?`, and the check then says that an
entry is still empty, as a format problem, not a wrong answer. Only harmless
formatting in a cell is tidied (spaces at its ends or around a fraction bar,
so `3 / 4` is 3/4, and a typographic minus). A cell that holds anything that
would split it into several entries (a space between digits, a comma, a
semicolon, a bar, a bracket) is never turned into another number: `1 2` is
not read as 12, nor `1,5` as 15. It is marked in the grid with the reason
(for `1,5`: use a point, 1.5), and written `#`, which the check reports as
an entry that is not one number. A cell that is not a number (`x`) is
marked too. For a row reduction, **Copy the last
matrix as the next step** adds a copy to edit, so only the rows that change
are retyped, and steps can be removed. Practice problems open the grid at
the size of the expected answer; a reduced row-echelon form takes the size
of the matrix it reduces. A student who opens the editor gets it open on
every matrix field from then on (remembered in the browser), until they
choose **Type it instead**.

In the book, selecting text shows four actions: **Explain this**, **Why is
this true?**, **Show geometrically** and **Find a related theorem**. They
open the panel on that question, with the block the selection is in
(example, theorem, figure, paragraph) as context. The panel shows which
section is being read, with the same requests for the whole section, so the
actions do not depend on a mouse. The selected text goes into the question box with
each formula as its TeX in `\( \)` (from MathJax's list of math items: MathJax 4
sets no `data-tex`), the sentence's punctuation put back outside the formula,
and without the book's permalink icons; after an action the selection is let go,
so that selecting the same text again brings the actions back. (Before
December 13, 2026 the box showed the text of the assistive MathML, with each
arrow before its letter, and a "🔗".)

Results carry **Save**, **Why is this true?** (the proof, shown under the
theorem), **How it connects**, **Practice one like this** (for examples with
a matching practice kind) and, when the device has an on-device voice,
**Read aloud**.

### Where the panel sits

**On a window at least 900 px wide** (a laptop, a desktop, a tablet held
sideways) the panel is a column at the right, from the top of the window to
the bottom, and the book is beside it: the page gets a right margin of the
panel's width, so the text moves over and wraps again, and nothing is
covered. (Before December 13, 2026 the panel floated over the lower-right
corner of the page, 460 px wide, and stepped aside when a result was
opened.)

- The left edge of the panel is a **handle**: drag it to change the width,
  or focus it and use the arrow keys (Left widens, Right narrows, Home and
  End for the widest and the narrowest; a double click goes back to the
  usual width). The panel starts 36% of the window wide, at most 460 px; it
  is never under 320 px, and always leaves at least 420 px for the book.
  The width is remembered in the browser.
- When less than 920 px is left for the book, the book's list of contents
  is folded away (its Contents button shows it again), and its top bar is
  laid out as the theme lays it out on a small screen; under 800 px the
  bar's buttons lose their words.
- **Open in new tab** gives the companion a tab of its own, for a second
  screen or a long quiz. It knows the section being read. A result opened
  there is shown in the tab with the notes (the tab it was opened from),
  and the companion stays in its own.
- A result opened in the notes leaves the panel open: the passage shows
  beside it.

**On a narrower window** (a phone, a tablet held upright) the panel is a
sheet at the bottom of the screen, above the book's own bar of buttons:
half the height, with the book readable and scrollable above it (the page
gets room at its end, so that its last lines can be brought above the
sheet), or the full height. The button in the sheet's bar says **Full
height** or **Half height**; a swipe up or down on the bar does the same.
A result opened from a full-height sheet brings it back to half height, so
that the passage shows above it. On a touch screen, opening the sheet does
not put the cursor in a text box (that would raise the keyboard over it),
and a tap into a text box gives the sheet the full height, since the
keyboard is about to take the lower part of the screen. On a screen less
than 480 px high (a phone held sideways) the sheet always has the full
height.

In both layouts the panel stays open from page to page (in the tab), with
its width or its height. Escape closes it, and the button brings it back
with its results.

**Settings:** the kind of explanation preferred (intuitive, geometric,
algebraic, rigorous; results of that kind move up a little), how much of
each result to show (brief, standard, everything), distraction-free reading
(hides the book's header, contents and footer; a button on the page brings
them back), and reading results aloud.

### Mathematics is typeset

Every formula the companion shows is typeset by MathJax, in the book's
formula font (Pagella), with the book's correction of the gap in front of
`\vec` (`index.html`; the book has it in `assets/custom.js`). That includes
what the companion writes itself: the names of the fields ("The vector
\(\vec{x}\)", "Your coordinates \([\vec{x}]_{\mathcal{B}}\)"), the
yes/no questions, the verdicts and messages of the checks ("\(A\) is
\(2 \times 3\)", "\(T(\vec{0}) \neq \vec{0}\)"), the names of the
topics, and, in Predict, explore, explain, the legend, the labels of the
sliders, the names in the words beside the picture and the labels inside
the picture. In the code and in the content files a formula is written as
in the book, in `\( \)`; nothing is written with Unicode letters in its
place (`content-test.py` checks the names in the content).

Four places cannot hold a typeset formula, and get the same text in plain
form from one function, `untex` in `core.js` (\(A\vec{x}\) becomes Ax,
\(\vec{b}_1\) becomes b₁, \(\R^n\) becomes Rⁿ): the entries of a menu
(a browser shows only text there), the names read by screen readers
(`aria-label`, `aria-valuetext`), the status line, and the summary that is
announced after a slider stops. What a student types, and the examples of
what to type (`[1 2; 3 4]`, `T(x, y) = (x + 2y, x - y)`), stay as typed, in
a typewriter face.

**The words that change with a slider.** A line such as
"\(\vec{x} = (0.5, 0.866)\), \(A\vec{x} = (1.366, 2.732)\), on
\(\operatorname{Col} A\)" changes at every move of a slider, so it is not
sent to MathJax each time. `explore.js` builds a line as a list of parts:
text, numbers, and names in TeX. Every name an activity can show
(`namesUsed`) is typeset once, out of sight, when its picture opens; a line
is then put together from copies of those. The numbers are plain text: the
companion's text is in TeX Gyre Pagella, the face of the formula font, so
they look the same. A move of a slider takes 1 to 6 ms on a laptop. Each
copy is a picture with its name in plain text for screen readers
(`role="img"`, `aria-label`), each line keeps a twin in plain text
(`data-plain`), and the announcement is made from the twins. The matrix is
drawn as a small grid between brackets.

**The names in the picture.** A formula cannot be typeset inside the text
of an SVG, so the names in a picture are labels in HTML laid over the
drawing (`.pee-labels`), placed in fractions of its width and height: they
stay in place at every size. They keep the size of the text when the
picture is small (a phone), so each is measured, kept inside the picture
and moved where it covers least; they are placed again when the picture
changes size.

**The Tab key.** MathJax makes every formula a stop of the Tab key, so that
it can be explored with the arrow keys. That stays so for the formulas of
the notes, the questions and the feedback. The name of a field, of a slider
or of a line in a legend is not something to explore: elements with the
class `names` have their formulas taken out of the Tab order after they are
typeset (`quietNames` in `companion.js`). The field is the stop, and it has
the same name in plain text.

**Choices.** The words of a choice are one box beside its button
(`.choice-text`). Before December 13, 2026, each formula in a choice became
a column of its own once it was typeset, and a choice with several formulas
was split into narrow columns.

`engine-test.js` tests `untex` and, with `wordsOf`, the words of an
activity; `content-test.py` builds the words of all 14 activities at
settings spread over their sliders and checks that every name in them is
among those typeset ahead, and that no plain twin has TeX left in it.

### Accessibility

Everything works from the keyboard (the modes are a radio group; Enter
searches; Escape closes the panel and the selection actions; the handle
that changes the panel's width is a separator that takes the arrow keys and
announces the width). Results,
hints and feedback are announced through a status line; focus moves to the
new content after an action the student takes, and not otherwise. Math is
typeset by MathJax with its speech and braille output, as in the book.
Every figure has a text description (PreFigure's own, or the image's alt
text); the map of connections, the explorer and the pictures of Predict,
explore, explain have their content in text beside them. Their sliders are
the browser's own (arrow keys move them, and they announce their value,
"θ = 45 degrees"); a short summary of what changed is announced after a
slider stops. A field whose label has a formula is named for screen readers
by the same words in plain text ("The vector x"), and the formula in the
label is not a stop of the Tab key. Each cell of the matrix editor is named by its row and column
("Step 1, row 2, column 3 (after the bar)"). Colours meet WCAG AA in light and dark mode; the panel follows
the book's dark mode and the reader's reduced-motion setting. axe-core finds
no violations in any mode, nor in the activities and the matrix editor at
desktop and phone widths, in light and dark mode (December 13, 2026).

### What is not there, and why

- **Handwritten input** and **voice input**: no recognizer of either runs on
  the device in every browser (Chrome's speech recognition sends audio to a
  server). Typing math in plain text (`[1 2; 3 4]`, `T(x, y) = (x + 2y, y)`)
  is accepted everywhere instead, and matrices can also be entered in the
  matrix editor's grid.
- **Reading aloud** uses only voices that the browser marks as on-device
  (`localService`), so nothing leaves the computer; the option is hidden
  where there is none.
- **A generative model** (to explain in its own words): left out, as the
  proposal ranks it last. A small model that runs in the browser would be a
  download of several hundred megabytes, and its answers could not be
  checked.

## How it works

At build time, `scripts/companion/build.py`

1. cuts the built pages of the chosen chapters into *units*
   (`extract.py`): every example (its statement), definition, theorem
   (statement), proof, remark, figure (caption, text description, and the
   address of its interactive page), and runs of the section's own
   paragraphs of up to about 120 words. A definition of several terms in a
   list (Definition 1.33) is also searched item by item. It records the
   cross-references of each unit, and it collects the defined terms and the
   chapter and section titles of the whole book (see "Questions about other
   chapters" below).
2. reads the teaching content of the searched chapters (`content.py`,
   `content/chN.toml`; see below), checks every id in it against the book,
   and adds the misconceptions and applications to the units.
3. embeds every unit with a small sentence-embedding model,
   [bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5)
   (the 8-bit ONNX build `Xenova/bge-small-en-v1.5`), using
   [transformers.js](https://github.com/huggingface/transformers.js) in Node
   (`embed.js`). The model files are downloaded from Hugging Face at a fixed
   revision and checked against their published hashes.
4. writes `full/companion/`: the page (`index.html`, `companion.js`,
   `modes.js`, `explore.js`, `editor.js`, `mastery.js`, `engine.js`,
   `core.js`, `study.js`, `companion.css`), the
   index (`index.json`), the teaching content and the map of connections
   (`content.json`), the model, and the ONNX runtime's WebAssembly
   (`vendor/`). transformers.js itself is loaded from the jsdelivr CDN, as
   MathJax is, at the version pinned in `package-lock.json`: served from the
   site, its minified bundle trips GitHub's secret scanning (a false
   "Mistral AI API key"), which then refuses the push to `gh-pages`.
5. adds one line, `<script data-companion="search"
   src="companion/launcher.js" defer>`, to every page of `full/`.
   `launcher.js` draws the button, the panel and the selection actions, and
   applies distraction-free reading.

The units are ranked by how close their meaning is to the question (the
cosine of the two embeddings), blended with the words they share (BM25;
weight 0.1 for questions, 0.03 for problems), with a small nudge for the
section being read and for the preferred kind of explanation. The same
file, `site/core.js`, does the text handling and the ranking at build time
and in the browser, so both sides treat text alike. If the model cannot
start on a device, the companion falls back to matching words.

Three rules shape the list of results (December 13, 2026, after the
student walkthrough of build d3e7e2f):

- **One place in the book, one result.** The passages of one subsection
  count once (the best stands for the subsection); before, "What is a
  shear?" showed the same heading, 4.5.4, three times.
- **Misconceptions answer claims.** At most one misconception is among the
  results, and it comes first only for a question that states a claim to
  test ("Is it true…", "Can a…", "…always…": `CLAIM` in `core.js`) or
  when it scores more than `MISCONCEPTION_MARGIN` (0.08) above the best
  part of the notes; otherwise it comes after it. "How do you compute the
  inverse of a 3x3 matrix" used to open with "A 2 × 3 matrix can have an
  inverse".
- **The preferred kind of explanation** (Settings) nudges by 0.05, and when
  none of the results has that kind, the best result that has it takes the
  last place if it is within 0.08 (`STYLE_REACH`). With the nudge alone
  (0.025) the setting changed nothing a student could see.

The words of a question are read as the notes write them: a size typed as
`3x3` or `2 x 3` is the notes' \(3 \times 3\), and *inversion*,
*inverting* and *invert* are *inverse* (`SAME` in `core.js`).

When the best match is weak (December 14, 2026, after the live review: an
off-topic question was answered with a Chapter 7 passage under "Where the
notes answer this"), the heading says so ("No close match in the notes";
"No close example", "No close figure"), with a line that the companion
searches the notes and does not make up an answer, and the nearest parts
stay folded behind a button ("Show related sections"); opened, they are
headed "Related sections, not an answer". Give me a hint gives no hints for
a problem that is close to no worked example, unless the student asks for
the nearest example's hints anyway.

`site/engine.js` is the exact arithmetic (fractions with `BigInt`): row
reduction, products, solutions, the parser of formulas such as
`T(x, y) = (x + 2y, 3x - y)`, the checks, the claims, and the practice
problems. Text that cannot be read raises an `InputError`, which the page reports as a format problem rather than a wrong answer: a vector with an empty entry between two commas or a comma at its end (`(0, , 0)`, `(1, 2,)`; before December 13, 2026 the empty entry was dropped and the shorter vector marked wrong), a matrix whose rows are not all the same length, or an augmented matrix whose bar is missing from some rows, moves from row to row, or has no entry on one side of it (`[1 2 | 3; 4 5 6]`, `[| 1 2; | 3 4]`, `[1 2 |; 3 4 |]`, `[|; |]`). A check that has no answer to check says so, without a verdict: one-to-one and onto with neither question answered, a span or independence question with neither the yes/no nor weights, ask for an answer (without giving it away), and a result shown on request (the matrix of \(T\), a product, a determinant, coordinates, a projection or a least-squares solution with the answer left empty) is shown in a neutral box, not as "Correct".

The checks never call a wrong answer right; that comes first (the third
review). So:

- **Sizes are checked everywhere.** The engine's operations (products,
  dot products, sums, `solve`, `columns`, determinants, transposes, row
  reduction, building a matrix) stop on sizes that do not fit, with a
  message saying what does not fit; nothing is ever cut off, padded or
  ignored, and a list of vectors with something outside its brackets
  (`(1, 2)` then `3 4`) is not read as one vector. Every check validates
  the sizes of the answer first, so that a wrong size is reported as a
  mistake.
- **Three kinds of error, none of them a verdict.** Text that cannot be read is an
  `InputError` (a format problem). A problem that cannot be checked as
  given is a `ProblemError`: sizes that do not fit (\(\vec{x}\) in
  \(\mathbb{R}^3\) with a basis of \(\mathbb{R}^2\), \(\vec{b}\) with 3
  entries for a 2-row \(A\)), a matrix that must be square and is not
  (inverse, determinant, eigenvector, diagonalization), vectors that must
  be independent and are not (the basis of a coordinates question, the
  vectors given to Gram–Schmidt), a transition matrix
  that is not stochastic (columns adding up to 1, no negative entry). The
  page says "This problem cannot be checked as given", about the problem
  and not the answer. An error in the companion itself is a
  `CompanionError`, reported as that, never as a wrong answer. None of the
  three is counted in the study history, and none shows a check mark.
- **Every part of an answer is checked, whenever it is given.** Weights
  for independence must be one for each vector, not all 0, and give
  \(\vec{0}\); weights for a span must give \(\vec{b}\); in both cases
  whether the set is independent or not, whether \(\vec{b}\) is in the
  span or not. Answers that contradict each other are wrong: Yes
  (independent) with the weights of a relation, No (not in the span) with
  weights, and in practice problems an inconsistent system with a
  solution, a matrix that is not invertible with an inverse, a vector not
  in the range with an input, a transformation that is not linear with a
  matrix. An empty answer that has a meaning is checked as that answer (an
  empty inverse means "not invertible", an empty solution "no solution");
  an unanswered Yes/No in a practice problem is asked for, never read as
  No.
- **Conditions are reported one by one.** A projection is right exactly
  when \(\vec{p}\) is in \(W\) and \(\vec{b} - \vec{p}\) is orthogonal to
  \(W\); each is checked and named. A steady state needs no negative
  entry, entries adding up to 1, and \(T\vec{S} = \vec{S}\); each is
  checked separately, and "divide by the sum" is advised only when that
  fixes the vector (never for a sum of 0, never for entries of both
  signs). Gram–Schmidt checks the sizes, then that the original vectors
  are independent, then that the answer has as many vectors, nonzero,
  orthogonal, each \(\vec{w}_k\) in
  \(\operatorname{Span}\{\vec{v}_1, \ldots, \vec{v}_k\}\).

`engine-test.js` tests it (526 tests, a test for each error of the student walkthrough of December 13, 2026 among them, including each kind of practice
problem with 60 random seeds: the stored answer passes its own check, and
wrong answers fail; the formulas of the Predict–Explore–Explain
activities, which `site/explore.js` evaluates, the states of the mastery
map, the study history, the matrix editor's cells, and a test for each
issue of the second and third reviews).

`independent-test.js` checks the checks against arithmetic of its own,
written independently of the engine: floating-point elimination,
determinants as sums over permutations, eigenvalues by the quadratic
formula, exact fractions of its own where floating point is not enough,
its own reading of what a student types, and each practice problem read
back from the TeX of its prompt (what the student sees), with the
rotations, reflections, projections and shears computed from their
geometry. For all 23 kinds of practice problem, with 120 random problems
of each kind (`SEEDS=800` for more), it judges the stored answer and
altered ones (an entry off by one, a multiple, an extra or a missing
entry, a wrong size, a vector dropped, repeated or added, the Yes/No
flipped, contradictory answers, empty and unreadable answers): the
engine must call right exactly the answers the independent validator
calls right. It also gives the "Check my work" checks random problems of
random sizes, some of them sizes that do not fit, with answers built to
be right and altered ones, and the engine's operations random sizes. With
800 seeds that is about 320,000 practice answers and 1.3 million checks,
in about 11 seconds; the build runs it with 120. `content-test.py` checks content wording
that a slip could undo (the shear's follow-up assumes \(k \neq 0\); the
reflection through the origin is told apart from a reflection across a
line; and every correction of the instructional content audit of December
12, 2026: missing hypotheses such as linear systems, \(\vec{b} \neq \vec{0}\),
\(n \ge 2\) and finite dimension, the change-of-basis feedback, the Markov
chains' regularity and probability vectors, the zero residual of the
projection activity, hints that gave the answer away), checks each new
numerical claim with exact fractions (the heights of the two images in the
order activity, the counterexamples), and checks that no choice or
feedback refers to a choice's position. For the questions corrected after
the follow-up report (q8-powers, q3-reflect-twice, q3-rotation-matrix,
q7-inverse, q5-col-basis), whose stems now say "for every", it checks with
exact fractions that the right choice holds in every random case tried and
that each other choice fails in at least one, so that no other choice is a
second right answer in disguise, and that the special cases the feedback
names are true. `engine-test.js` checks, for every
question in the content, that shuffled choices keep their text, feedback
and rightness.

`construct-test.js` tests the conditions of the twenty counterexample tasks
and of the fifty-four examples to construct (with the cases the reviews of
December 13 found, kept as regressions):
what cannot be read is a format message and not a verdict, every condition
of every task is seen to hold and to fail, and the formula and the
polynomials are read as typed. `construct-reference.py` writes the
conditions a second time, in Python and by other methods (a rank is the
size of the largest nonzero minor, a determinant a sum over permutations,
the characteristic polynomial is compared at four points, paths of links
come from a matrix power), and compares the two, condition by condition, on
the sample answers of the content files (all accepted) and on about 16,900
constructions made at random: valid ones built in many ways, each with one
number changed, constructions with no structure, and all 64 networks of
links on three pages. `content-test.py` checks the wording: two tasks per
chapter, in a topic of the chapter, and nothing the student is shown gives
the sample answer away.

The build runs all five: `engine-test.js`, `independent-test.js`,
`construct-test.js`, `construct-reference.py` and `content-test.py`.

### What a student downloads

| | Size | When |
| --- | --- | --- |
| The companion page, its scripts and styles | 0.2 MB (60 KB compressed) | when the panel first opens |
| `index.json` (Chapters 1–10, 1128 units) and `content.json` | 2.6 MB (0.8 MB compressed) | when the panel first opens |
| `launcher.js` | 18 KB (6 KB compressed) | on every page of the book |
| The model and its tokenizer | 33 MB (25 MB compressed) | the first search by meaning |
| The ONNX runtime (WebAssembly) | 13.6 MB (3.7 MB compressed) | the first search by meaning |
| transformers.js, from jsdelivr | 0.6 MB (0.2 MB compressed) | the first search by meaning |

About 47 MB for the first search, once: the browser keeps the files. To make
the wait short or invisible:

- nothing is downloaded until the panel is opened;
- the model starts downloading when the student clicks into a question box
  (unless the device asks to save data), so it is often ready before the
  question is finished;
- the first results come at once from matching words, and are reranked by
  meaning when the model is ready, with a progress bar meanwhile;
- the quiz, practice problems, checks, connections, prerequisites, study
  history and the explorer need no model at all.

### Questions about other chapters

With all ten chapters searched, every defined term of the book is in the
search, so this never fires; it matters only when the search covers part of
the book (as it did, Chapters 1–3, until December 2026). Then a question
about a later chapter ("How do I find the inverse of a matrix?") still finds
something in the searched chapters, so the companion also checks
the question against the terms of the chapters it does not search: the
defined terms (`<dfn>`) and the chapter and section titles of the whole
book. If the question uses one of them and the best match is not strong, the
companion says where the topic is: *This looks like a question about a topic
of Chapter 4 ("inverse of a matrix"). The search covers Chapters 1–3 only
for now.* A term is left out if a searched chapter defines it or uses it
three times or more, or if it is too common a word to point anywhere (the
list `GENERIC` in `site/core.js`). The list is rebuilt at every build, so it
shrinks by itself as chapters are added.

Opening a result unfolds the example or proof it points to and scrolls to it.
The panel stays open: beside the book it hides nothing, and a full-height
sheet goes back to half height (see "Where the panel sits").

## The teaching content: `content/chN.toml`

One file per chapter, read when that chapter is searched. Math is written
as in the book (`\( \)`, `\[ \]`, the book's macros); strings in `'''` are
literal, so backslashes need no escaping. Ids are the book's `xml:id`s; an
entry naming an id the book does not have is left out with a warning, so a
renamed id never breaks the build.

| Table | What it holds |
| --- | --- |
| `[[topic]]` | A concept of the chapter (`key`, `name` (a formula in it is in `\( \)`, as in "Subspaces of \(\R^n\)"; menus show it in plain text), `section`, `units` to review, best first, and `practice`: the kinds of practice problem that count as evidence for it in the mastery map, as `special/rotation` for the rotations among the special transformations). The quiz, the misconceptions and the mastery map are organized by topic. |
| `[[hint]]` | Two hints for one example (`example`, `hints = [first, second]`). The first points to the idea, often as a question; the second to a method or the first step. Neither gives the answer, the scalars, the bases or the exact row operations of the example: the worked solution is in the notes, on request. |
| `[[quiz]]` | A multiple-choice question: `topic`, `level` (1 or 2), `question`, `choices`, `answer` (index from 0), `feedback` (one per choice), `review` (ids), optional `followup` (the id of the next question after a right answer), optional `hint` (shown on request, under the choices, before answering: a question to think about or a method, not the answer). The choices are shown shuffled, so no choice or feedback may refer to a position ("the first choice", "all of the above"). State every hypothesis a formula needs ("for every", \(n \ge 2\), finite-dimensional, nonzero) and check the degenerate cases (zero, singular, equal bases, an absorbing chain), so that no distractor is also true in a special case. |
| `[[misconception]]` | A false belief (`claim`), what is true (`truth`), a `counterexample`, its `topic` and `refs`. Searched with the notes. |
| `[[construct]]` | A construction. A counterexample: `id` (`cxN-…`, the same id as its fields and conditions in `site/construct.js`), `topic`, `title` (a formula in it is in `\( \)`; the menu shows it in plain text), the false `claim`, the `task`. An example to construct: `kind = "example"`, `id` (`exN-…`), and no `claim`. For both, the `hint`, `success` (why an accepted construction refutes the claim), `review` (ids), and, for the instructor and the tests only, `sample` (one valid answer, field by field) and `sample_note`. A new task needs its conditions in `construct.js` and a second version of them in `construct-reference.py`. |
| `[[prerequisite]]` | For a `section`: `needs`, each with an `id` and `why`, or a `text` for knowledge outside the notes (trigonometry). |
| `[[relation]]` | Statements that are `equivalent` or that `leads-to` one another, with the ids that state each part. |
| `[[application]]` | A short real-world use (`title`, `body`, `refs`). Searched with the notes. |
| `[[explore]]` | A Predict–Explore–Explain activity: `topic`, `section`, `title`, `setup`, the prediction (`predict`, `choices`, `answer`, `feedback` for each choice), the sliders (`params`: `name` (one letter), `label` (the symbol in `\( \)`, then what it does in parentheses, as in `'\(\theta\) (the mirror line)'`), `min`, `max`, `step`, `start`, and `unit = "°"` for an angle in degrees), the `matrix` (its four entries, row by row, as formulas in the sliders: numbers, `+ - * / ^`, parentheses, `sin cos tan sqrt abs`, `pi`, and `deg` for \(\pi/180\), as in `cos(t*deg)`), the `picture` (`square`, the default; `rows`, the row picture of \(A\vec x = \vec b\) with `rhs` = the two right-hand sides; or `plain`), an optional fixed `view` = [xmin, xmax, ymin, ymax] (needed for `rows`), what the explorer reports (`show`: `matrix`, `images`, `area`, `det`, `lengths`, `angle`, `shape`, `solutions`, `vectors` (with \(\lambda\) when \(T(\vec x)\) is a multiple of \(\vec x\)), `outputs`, `target`, `residual`, `orbit`), optional `lines` (`through` a direction; `color` mustard, olive or wine), `points` (`at`, with a `label`) and `vectors` (`at`; `label`; `image`, the name of its image; `hide_input`; `steps` for the orbit \(\vec x, A\vec x, A^2\vec x, \ldots\)), `grid = true` for the image of the whole grid, names for the columns (`columns`), the letter of the transformation (`name`, default `T`; every other name, of a column, a vector, its image, a line or a point, is text with its formula in `\( \)`, as in `'\(\vec{b}_{\parallel}\)'` or `'\(\operatorname{Col} A\)'`, or plain words, as in `"steady state"`), the `explore` instructions, the `explain`ation and its `refs`, and a `[explore.followup]` question as in the quiz; optional `cases`, the cases the explanation rests on (December 14, 2026), each a `label` with formulas in the sliders and `det` that are `zero`, `nonzero`, `positive` or `negative`, as in `{ label = '''no solution: the lines are parallel''', zero = ["k - 4"], nonzero = ["c - 6"] }`, ticked off as the picture shows them (`cases_any_order = true` when they are places of one kind to find, as two lines): the student can still read the explanation with a case not found, once told which, and the explanation then says that the picture has not shown it. Both notes follow the cases as the sliders find them, without moving the focus (after the live retest of December 14, 2026): the warning lists only the cases still missing, and goes, with the button back to "Explain what I saw", once none is; the note in the explanation says when every case has been found. Nine activities have them; `content-test.py` checks that each case can be reached on the grid of the sliders, on its own. The build checks every formula at the ends of the sliders and leaves out an activity it cannot draw. |
| `[styles]` | Ids whose kind of explanation differs from the default for their kind (proofs and theorems rigorous, figures geometric, remarks and paragraphs intuitive, definitions algebraic, examples algebraic). |

The ten files together: 63 topics, two hints for each of 218 examples, 132
questions (112, and 20 advanced ones: two per chapter, from the conceptual
challenge bank of December 12, 2026, checked and adapted to the notes, each
with a hint), 57 misconceptions, 23 relations, 25 applications, 14
Predict–Explore–Explain activities, 20 counterexamples to construct (two per
chapter), 54 examples to construct (four pilots and one for each other topic outside the applications), and prerequisites for 44 sections. They
were written by Claude from the text of the chapters in December 2026 and
have not been checked by the author (Chapter 3 had a review, whose
corrections are in): each is marked as a draft at its top.

| Chapter | Topics | Examples with hints | Questions | Misconceptions | Activities |
| --- | --- | --- | --- | --- | --- |
| 1 | 8 | 30 | 14 | 6 | 1 |
| 2 | 6 | 19 | 12 | 5 | 1 |
| 3 | 9 | 30 | 23 | 11 | 5 |
| 4 | 6 | 28 | 13 | 6 | 1 |
| 5 | 5 | 12 | 12 | 5 | 1 |
| 6 | 4 | 11 | 11 | 5 | 1 |
| 7 | 7 | 20 | 12 | 5 | 1 |
| 8 | 5 | 9 | 10 | 5 | 1 |
| 9 | 6 | 18 | 11 | 4 | 1 |
| 10 | 7 | 41 | 14 | 5 | 1 |

Sections with no worked example get no authored hints (9.3, 7.6 and 7.7);
the hint mode builds two from the ideas an example refers to instead.

**Thin topics.** The mastery map needs at least two different questions or
problems on a topic. Outside Chapter 3, many topics have fewer than three
concept questions and no practice problems: 11 have only one question
(elementary operations, basic and free variables, interpolation, solution
structure, the transpose, vector spaces, subspaces of vector spaces,
pictures, the long run, PageRank, dot product and length; the matrix of a
transformation, multiplicity and coupled oscillators have two since the
advanced questions), and 2 have none (vector
algebra, matrix arithmetic). A topic with one question shows *Developing:
this topic has only one question so far*; a topic with none is left out of
the map and of the quiz's list, and the map says how many. Writing a second
question (a third, ideally, with one at level 2) for each would close the
gap.

## Building it

`scripts/build-site.sh` runs it after the PDFs, so both workflows build it.
It is an extra, like the PDFs: if it fails (for instance, Hugging Face cannot
be reached), the book deploys without it and the log says why. It needs Node
(both workflows set it up) and installs transformers.js from
`scripts/companion/package-lock.json` with `npm ci`.

```sh
pretext build full --no-generate
python3 scripts/companion/build.py                     # Chapters 1-10; model from Hugging Face
python3 scripts/companion/build.py --model-dir DIR     # model files already on disk
python3 scripts/companion/build.py --remove            # take it out of the build
```

Then look at a page of `output/full` through a local server (the model will
not load from a page opened straight off disk):

```sh
cd output && python3 -m http.server 8000     # http://localhost:8000/full/
```

The companion page also opens on its own, at `full/companion/index.html`.
On a local copy (an address on `localhost` or `127.0.0.1`), adding
`?wait=5` to its address shortens the five minutes between hints to five
seconds, for trying the hints out; the published site ignores it.

To test the arithmetic, and to see how well the search finds things:

```sh
node scripts/companion/engine-test.js
SEEDS=800 node scripts/companion/independent-test.js
node scripts/companion/construct-test.js
python3 scripts/companion/construct-reference.py
python3 scripts/companion/content-test.py
node scripts/companion/check.js output/full/companion
```

`check.js` prints, for each sample question and problem, where the expected
unit landed. On the whole book, with the published model (December 13,
2026, with the three rules above): 74 of 82 questions and 55 of 68 problems
have an expected unit in the top three (57 and 45 in first place), and 6 of
the 7 off-topic queries come out weak. (Before the rules, December 12: 71 of
81 and 55 of 68, 53 and 44 in first place.) (On Chapters 1 to 3 alone it was 43 of 48 and 41 of 47: with four
times as many parts to choose from, the search is a little less sure.) Most
misses return a relevant part all the same, such as the section "6.1
Cofactor Expansion" for "How do I compute the determinant of a 3x3 matrix?"
in place of its definition. The off-topic miss is "What is the derivative of
sin x?": its best match scores 0.66, above the line of 0.58 below which a
question is called weak, because Chapter 7 treats differentiation as a
linear transformation; the lowest-scoring real question scores 0.67, too
close to move the line safely. Two older known misses: "What is a shear?" (the notes treat shears only in examples,
which Ask shows under the answer, not among the three results), and "How do
you test if T is injective using the homogeneous equation?" (Theorem 3.22
says \(A\vec x = \vec 0\) and not "homogeneous").

Choices made on these queries: the start of an example's solution is not
embedded with it (it helped on Chapter 1 alone, and hurt on Chapters 1 and
2); the search prefix of the bge model is put in front of every query; with
Chapter 3, a problem that uses a term of a later chapter is called weak
below a meaning score of 0.76 (it was 0.74), and the worked examples under
an answer are shown from a score of 0.62.

## Adding chapters, and opening it to students

- **A new chapter:** add it to `--chapters` in `scripts/build-site.sh`
  (the panel's label follows), add its queries to `check.js`, and add
  `content/chN.toml` (copy the structure of `ch3.toml`; give its topics
  `practice` lists for the mastery map). The modes pick it up; the panel's
  footer lists the chapters that have teaching content. `PRACTICE_FOR` in
  `site/modes.js` lists the examples that get "Practice one like this",
  and `PRACTICE_CHAPTER` in `site/engine.js` the chapter of each kind of
  practice problem.
- **The student notes:** run `build.py` on `output/web` as well (it takes
  `--site`). It reads only the pages that are built, so it follows the
  release list by itself. Two things to settle first: the first search costs
  each student about 47 MB once, and the panel's button would then sit
  beside the Socratic tutor's on the problems pages (`launcher.js` moves it
  up when that button is there).

## Files

| File | What it does |
| --- | --- |
| `scripts/companion/build.py` | Builds the companion into a book (see above) |
| `scripts/companion/extract.py` | Cuts built pages into units, with their cross-references |
| `scripts/companion/content.py`, `content/ch3.toml` | The teaching content, checked against the book |
| `scripts/companion/embed.js` | Embeds the units (Node) |
| `scripts/companion/check.js` | Sample queries and expected results |
| `scripts/companion/engine-test.js` | Tests of the arithmetic, the practice problems, the editor's cells, the study history (hints, help and older histories included), the mastery map with help kept apart from independent evidence, mathematics as plain text (`untex`), the words of an activity, and the pictures of accepted constructions as data (`figureOf`) |
| `scripts/companion/independent-test.js` | The checks and the practice problems against independent arithmetic, at random |
| `scripts/companion/content-test.py` | Checks of content wording and of its numerical claims; that names with mathematics are written in `\( \)`; the words of all 14 activities |
| `scripts/companion/construct-test.js` | Tests of the conditions of the counterexample tasks and of the examples to construct; also judges constructions for `construct-reference.py` |
| `scripts/companion/construct-reference.py` | The conditions a second time, by other methods, compared with the companion's at random |
| `scripts/companion/site/construct.js` | Constructions: the fields and the conditions of the twenty counterexamples and the fifty-four examples |
| `scripts/companion/site/figures.js` | A picture of an accepted construction, from the student's numbers: the data (exact), the drawings and the description in words |
| `scripts/companion/site/shuffle.js` | The shuffled order of the choices of multiple-choice questions |
| `scripts/companion/site/core.js` | Text handling and ranking, shared by build and browser; `untex`, mathematics as plain text |
| `scripts/companion/site/engine.js` | Exact arithmetic: checks, claims, practice problems |
| `scripts/companion/site/index.html`, `companion.js`, `companion.css` | The companion page, the two searches, results and settings |
| `scripts/companion/site/modes.js` | Hints, tests, visualize, connections, checks, prerequisites, study |
| `scripts/companion/site/explore.js` | Predict, explore, explain: the formulas, the picture and its typeset labels, the words (names typeset once, then copied), and the three steps |
| `scripts/companion/site/editor.js` | The matrix editor |
| `scripts/companion/site/mastery.js` | The mastery map's estimate: states, evidence (alone or with help), next step |
| `scripts/companion/site/study.js` | The study history (a timestamped log of answers, and the help each was given with) and settings, in the browser only |
| `scripts/companion/site/launcher.js` | The button, the panel (a column beside the book, or a sheet at the bottom), selection actions and distraction-free reading on the book's pages |
| `scripts/companion/package.json`, `package-lock.json` | transformers.js 4.3.2, pinned (the build uses it in Node; the browser gets the same version from the CDN) |
