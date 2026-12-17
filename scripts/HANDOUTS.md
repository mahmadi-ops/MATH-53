# Lecture handouts and staged release

One source gives three outputs. The targets are in `project.ptx`.

| Target | What it is | Publication file | Published at |
| --- | --- | --- | --- |
| `web` | The student notes: the book, with only the sections that have been released | `publication/student.ptx` | the site root, as before |
| `handouts` | One handout per section, given out before the lecture | `publication/handouts.ptx` | `handouts/` |
| `full` | The complete book, for the instructor | `publication/publication.ptx` | `full/`, a folder that no page links to (see [The complete book](#the-complete-book)) |

The `print` target builds the complete book as a PDF, and `print-student` the
student notes, with the release list of `web`. Neither is deployed itself;
see [PDFs of the notes](#pdfs-of-the-notes).

```sh
pretext build web --no-generate        # the student notes
pretext build handouts --no-generate   # the handouts
pretext build full --no-generate       # the complete book
```

Chapters 1 to 10 have handouts. Chapters 1 to 9 have release labels; Sections
10.1 to 10.5 carry none. Section 10.6 is still an outline and is withheld: it
carries `component="sec-orthogonality-applications"`, which is not in the
release list, and so do the two sentences of Sections 10.1 and 10.2 that point
forward to it. It has no handout either: a `<drop>` line in the settings leaves
the section out.

## Handouts

A handout keeps, in book order,

- every definition,
- the statement of every theorem, lemma, corollary and proposition, without its
  proof (and of every algorithm and principle); a theorem that has a proof in
  the book is followed by "Proof." and blank space to write it in class,
- the title and statement of every example, followed by blank workspace,
- every activity (Section 10.1 has one): its title and what it asks, followed
  by blank workspace,
- every true/false problem, checkpoint and Parsons problem, with blank space
  under each part,
- a few remarks and derivations, asked as questions with space under them
  (see `<prompt>` below),
- on the web page only, every Sage cell, where the book has it; a cell that
  would compute something the handout asks keeps its data and leaves those
  lines to be typed in class (see Sage cells below).

It drops everything else: introductions, connecting paragraphs, remarks,
proofs, solutions and plain exercises. It contains no solution, no answer and
no hint.

A few connecting paragraphs are kept by name, because a kept statement cannot
be read without them: the shorthand for operations on equations (1.2) and on
rows (1.3), the set-up of the three equations for the cosines with its figure
(1.6), the definition of a magic square (1.6), the remark that defines the
trivial solution (2.3), and the opening paragraph of 3.3, which says that the
matrix of a transformation of the plane is determined by the images of the
standard basis vectors. In Chapters 4 to 6: the identity transformation (4.4),
the reminder of the three elementary row operations and the shears H_a and V_b
(4.5), a picture as three matrices and the grayscale matrix M with its figure
(4.7), and the two paragraphs of 6.4 that set up the transformation
T(x, y) = (u, v) and the linear map T(x) = Ax. In Chapters 7 to 9: the remark
that subspace and basis carry over to a vector space (7.2), how to read the
arrow in the name of a change of basis matrix, with the triangle figure of
change of basis through the standard basis (7.4), the two pictures A
and D with the row of blends (7.6), eigenvectors of a transformation, basic
eigenvectors and the eigenspace, and the two challenge problems (8.2), the
epidemic model (9.3), the graph model and the three kinds of surfer of
PageRank (9.4), and the two carts with the names normal mode and natural
frequency (9.5). In Chapter 10: the paragraph that defines a unit vector
(10.1), the picture of the projection onto a line, which the question before
it refers to (10.3), and, in 10.5, the inconsistent system that opens the
section and the table of carbon dioxide measurements that the Sage cell fits a
line to. Each has an xml:id in
the book and a `<keep>` line in the settings.

The handout source is **generated**. `scripts/make-handouts.py` reads the book
and writes `source/handouts.ptx` and one file per section in
`source/handouts/`. Those files are committed, because both workflows build
what is in the repository. Do not edit them: change the book, the settings or
the nudges, then

```sh
python3 scripts/make-handouts.py            # regenerate
python3 scripts/make-handouts.py --report   # the same, and list what was kept and dropped
python3 scripts/make-handouts.py --check    # write nothing; fail if the files are out of date
```

and commit the result with the change that caused it. The macros and the figure
preambles are not copied: `source/handouts.ptx` reads them from
`source/main.ptx`, so they are written in one place.

The web page is the accessible version of a handout. The print icon beside its
title opens the print preview; *Print*, then *Save as PDF*, gives the paper
copy. The PDF is a print copy only, since screen readers do not read
mathematics in a PDF reliably, and the first line of every handout says so.

### Settings: `scripts/handouts/settings.xml`

- `<chapter ref="...">` lists the chapters that have handouts. To add a
  chapter, add its xml:id and run the script. The script stops with a message
  if the chapter holds something it cannot handle yet; the cases are listed
  under "What the script refuses" below.
- `<space ref="ID" value="4in">` sets the workspace of one item: an example,
  a task, a theorem (the space for its proof), or a part of a true/false
  problem or checkpoint. `value="none"` leaves it out. An item that is not
  listed gets the default for its kind, set on the `<workspace>` element: 2in
  under an example, 2.5in for a proof, 1in under a true/false part, 1.5in
  under any other self-checking part. On the web page each
  workspace is a dashed box of exactly that height. In the print preview the
  browser stretches the workspaces of a page to fill the page, so there the
  values set proportions more than exact heights.
- `<keep ref="ID">` carries into the handout a figure, an interactive figure,
  a remark, or a paragraph that would be dropped (give the paragraph an xml:id
  in the book first). Nothing inside a solution or proof can be kept.
- `<drop ref="ID">reason</drop>` leaves out something that would be kept, and
  records why an interactive figure is left out. With the xml:id of a section
  it leaves the whole section without a handout (the outline 10.6). That works
  only at the end of a chapter: a handout takes its number from its place, so
  the script stops if a section follows a dropped one.
- `<title ref="EXAMPLE-ID">...</title>` gives an example another title in the
  handout only, for a title that gives the answer away ("A System with a Unique
  Solution" is "A First System to Solve" in the handout). The book keeps its
  title.
- `<prompt ref="ID" of="FINGERPRINT" workspace="2in">...</prompt>` turns a
  remark or a paragraph of the book into a question in the handout, with space
  under it: the claim of Remarks 3.30, 3.39 and 3.46 without the reason, the
  question of Remark 3.48, Remark 1.18 asked about Example 1.16, and the set-up
  of the interpolation system (1.5) and of the rotation matrix (3.3). Chapters
  4 to 6 add the question remarks 4.14, 4.29 and 4.32, the observations 4.60,
  4.62, 5.28 and 5.34 and the remarks 4.69 and 5.22 asked as questions, the
  derivation of x = A^(-1)b (4.4), what each matrix operation does to a picture
  (4.7, which has no definitions, theorems or examples of its own), and the
  derivation of the Jacobian determinant as an area factor (6.4). Chapters 7
  to 9 add the open questions of remarks 7.7, 8.5 and 9.4, remarks 7.76, 8.20
  and 8.23 asked, why the row reduction algorithm for a change of basis works
  and the recipe of Remark 7.35 for other vector spaces with its reason asked
  (7.4), the plane of cats (7.6) and the distance, nearest
  reference and score of the recognition section (7.7) worked as questions,
  the characteristic equation (8.1), the verification and prediction parts of
  the two challenges of 8.2, the transition matrix and steady states of the
  epidemic (9.3), and the equations of motion of the coupled carts and their
  decoupling (9.5). Chapter 10 adds remarks 10.20, 10.87, 10.110 and 10.111
  asked, the recipe of Remark 10.31 with its reason asked, and, worked as
  questions, the projection onto a line (10.3), the first step of
  Gram-Schmidt and the volume and angle of the transformed cube (10.4), and the
  normal equations, least squares through `A = QR` and the set-up of line
  fitting (10.5). A remark
  keeps its title, name and number, and the content of the prompt replaces its
  body; a paragraph needs an xml:id in the book. The workspace goes on the last
  paragraph, since PreTeXt does not take one on a remark. `of` works as for
  `<statement>` below. With `workspace="none"` a prompt only rewords a
  paragraph: the instructions of the Parsons problems of 4.4, 4.6, 5.3, 10.2
  and 10.3 say what to do on paper, those of 4.6 leave out the book's sentence
  on how each converse goes, and those of 5.3, 10.2 and 10.3 the sentence that
  names the facts each proof uses.
  A prompt may carry numbered equations of the text it stands for, so that a
  later statement can still refer to them by number: write them with the same
  xml:ids. They must be the first numbered equations of that text, in the same
  order; the ones after them get placeholders. The prompt of 10.4 carries the
  matrices `R(s, k)` and `Q(theta)`, which the checkpoint after it refers to,
  and leaves out the sentence of the book that gives the answer of the example
  before it.
- `<statement ref="EXAMPLE-ID" of="FINGERPRINT">...</statement>` gives an
  example another statement in the handout only, for a statement that gives an
  answer away. The book keeps its statement. Because the handout then holds a
  copy of the mathematics, `of` records a fingerprint of the book's statement:
  when the book's statement changes, the script stops, shows the new
  fingerprint, and asks you to compare the two. To add one, write it with any
  `of` value and run the script; the message gives the value to use.

### Numbers match the book

Handout 1.4 is Section 1.4, and Example 1.40 is Example 1.40 in both. For
every numbered item of the book that a handout leaves out, the script writes an
empty placeholder in the same place: an empty `<remark>` for a remark, figure,
table or inline exercise, and a paragraph with one numbered equation for a
numbered equation. That includes the items inside dropped solutions and proofs.
A handout therefore shows gaps: 1.9, 1.12, 1.14.

Every placeholder has an xml:id that starts with `stub-`, and one rule in
`assets/handouts.css` hides them, on the page, in the print preview and from
screen readers. They do show in a LaTeX build of the handouts, which is not
published.

This mirrors `publication/publication.ptx`, where theorems, examples, remarks,
figures and inline exercises share one counter that restarts in each chapter,
and equations have another. The script reads that file and stops if figures are
ever given a counter of their own.

### True/false problems, checkpoints, and other self-checking problems

`publication/handouts.ptx` switches hints, answers and solutions off for every
kind of exercise and for activities. Two kinds of self-checking problem occur.

**An example with self-checking parts** (the true/false examples). In the book
its parts are tasks of an `<example>`. PreTeXt ignores the answer switches
there, and print would show "Answer. True." and the feedback. So the script
writes such an example as an `<activity>`, with the same introduction and
tasks. A `<rename>` in `source/handouts.ptx` makes it read "Example", and
`publication/handouts.ptx` has no `<projects>` line, so an activity takes its
number from the counter of the examples: name and number are the book's.

**An activity of the book** (Chapter 10 has one, in Section 10.1) cannot stay
an `<activity>`, because a handout renames every activity to "Example". The
script writes it as an `<exploration>`, with its title, what it asks and a
workspace, and a second `<rename>` in `source/handouts.ptx` makes it read
"Activity". `publication.ptx` and `student.ptx` have no `<projects>` line
either, so in the book and in the handout it is numbered with the theorems and
examples. `assets/handouts.css` gives it the panel of the examples. The script
stops if the book ever uses an exploration, a project or an investigation, or
puts a self-checking problem inside an activity.

**A checkpoint**, an inline `<exercise>` of the book, stays an `<exercise>`
and reads "Checkpoint", as in the book.

The book's feedback gives the argument, so a handout never copies it. What a
part shows instead depends on its kind:

- **True/false**: a **nudge** from `scripts/handouts/nudges.xml`, keyed by the
  xml:id of the part. PreTeXt shows the same feedback whichever answer the
  reader picks, so a nudge must not say True or False and must not give the
  argument. It points to the definition or theorem to reread, or says what to
  check.
- **Fill-in**: a correct blank is answered with a bare "Yes.", any other
  entry with the part's nudge. The tests aimed at particular wrong answers,
  whose feedback explains the solution, are removed.
- **Select all that apply**: no feedback per choice. Runestone lists the
  feedback of every ticked choice, which would repeat a nudge, and its own
  message already says how many of the ticked choices are right. The choices
  are put in a fixed scrambled order.
- **Multiple choice with one correct choice**: the choices are put in a fixed
  scrambled order, so the correct one is not always first, and each shows the
  nudge.
- **Parsons**: every block gets an `order` number; without one, the LaTeX
  build lists the blocks in the correct order. On the web page the puzzle works
  as in the book, in the book's colors, and its drop area is the workspace:
  the writing space under it is hidden on the web page. The print preview
  hides the blocks, drop area and buttons instead (`assets/handouts.css`), so
  the paper copy shows the statement and room to write the proof; the
  instructions before the puzzles say so.

The script stops if a part that needs a nudge has none. Chapters 1 to 10 have
no single-answer multiple-choice problem, so that path has not run on a real
problem yet.

Each part gets a `label` of its own (`handout-` plus its xml:id), so that an
answer saved on a handout page is not mixed up with one saved in the book.
PreTeXt also uses the label as the HTML id, so a problem without parts (the
Parsons problems) has the id `handout-...` on the handout page.

### Figures and interactive figures

A figure is kept when it sits inside a kept statement or a kept statement
refers to it, and never when it sits inside a solution or proof. Read the
caption and the description of a kept figure once: they must say what is
given, not the result. An interactive figure is kept only if `settings.xml`
keeps it by name.

### Sage cells

Every Sage cell of a handout chapter has an xml:id in the book and a line in
`settings.xml`, and the script stops at a cell that has neither:

- `<sage ref="ID" />` keeps the cell as it is in the book. Use it when running
  the cell answers nothing the handout asks: the data and helpers of a
  section, and experiments on material the handout leaves out.
- `<sage ref="ID" of="FINGERPRINT"><![CDATA[ code ]]></sage>` gives the
  handout its own code. A cell that would compute an answer (a matrix the
  handout asks for, a steady state, a picture a question asks about) keeps its
  data lines, and each line it leaves out is replaced by a comment beginning
  `# your turn:`, to be filled in during class; a cell that is nothing but the
  answer becomes a single such comment. Each "your turn" is followed by a
  `# How:` comment showing the Sage code it needs on the smallest example that
  is not the problem (usually a 2 x 2 matrix), so that students who have not
  met Sage can complete it without being shown the answer. The same mechanism adds a one-line
  comment to a data cell whose explaining paragraph the handout leaves out.
  `of` is a fingerprint of the book's cell, as for `<statement>`.

The first cell of each page starts with three comment lines saying that the
cells share their variables, so they run in order, and that each "your turn"
comes with a small example and is completed before the cells after it. The print preview hides every
Sage cell, and the browser check confirms it, and that each page has as many
cells as its source. Of the 39 cells in Chapters 1 to 10, 12 are kept as in the
book, 4 are data cells with a comment added, and 23 leave their answer lines
for class.

### Cross-references

A kept statement may refer to something the handouts do not contain. The script
replaces such a reference by plain text ("Figure 1.11", or "(3.1)" for an
equation) and lists it in its report. There are five: Section 7.6 and Table
7.60, named in the question of 7.7, Figure 9.29, the animation named in the
example of 9.5, equation (3.1), the rotation matrix, named in an example of
10.3, and Chapter 1, named in the paragraph that opens 10.5.

A reference opens in place, as a preview, only when it points to a block: a
definition, theorem, example, remark, figure, numbered equation, or a paragraph
with an xml:id. A reference to a section, subsection or chapter leaves the
page. So point to the block, and write the definitions and theorems that a
`<prompt>` or `<statement>` uses as `<xref>`s too.

### What the script refuses

It stops, naming the item, when

- an example has no `<statement>` (split it into a statement and a solution in
  the book first),
- a self-checking part has no nudge, or `nudges.xml` holds a nudge nothing uses,
- an example or exercise holds a kind of self-checking problem it does not
  handle yet (matching, card sort, clickable area, and so on),
- the book uses a project, exploration or investigation (an activity is kept,
  see above), or `publication.ptx` gives them a counter of their own,
- a section that is dropped in the settings is followed by another section,
- a prompt carries numbered equations that are not the first ones of the text
  it stands for,
- a chapter has an exercises division or a worksheet beside its sections.

An exercises division inside a section (the Sage exercises of 9.3) is left out
and listed as skipped in the report: its exercises are numbered within the
division, so they cannot keep the book's numbers in a handout.

Footnotes are not given placeholders, so a footnote in a kept statement could
carry a different number than in the book. The footnotes of Chapters 1 to 10
(4.5, 7.6, 7.7, 10.5) are all in paragraphs that the handout drops or rewords.

### Checks

```sh
python3 scripts/check-handouts.py --build
python3 scripts/check-handouts.py --build --browser --pdf-dir /tmp/handout-pdfs
```

The first command checks the generated source (up to date; no solution, answer,
hint or proof; every feedback a nudge or the bare "Yes." of a correct blank), builds the handouts as LaTeX in a
temporary folder and looks for anything that reveals an answer, and compares
the name and number of every kept item with the complete book. The second also
opens every handout and its print preview in headless Chromium: placeholders
invisible and absent from the accessibility tree, every workspace at its set
height on the web page and present in the print preview, every Sage cell on
the web page and none in the print preview, nothing answered, no feedback showing, mathematics typeset, headings in order, images
described, links with text. It saves each print preview as a PDF. Look at one.
On a machine that cannot reach the CDN, add `--mathjax-dir node_modules` after
`npm install mathjax@4 @mathjax/mathjax-pagella-font@4`.

### Styles

`publication/handouts.ptx` is `publication.ptx` with these changes: the address
`.../MATH-53/handouts/`, no hints, answers or solutions for any exercise type,
and everything shown open instead of folded behind its title. The handouts load
`assets/custom.css` and `assets/custom.js` whole, for the book's type, the
matching math font, the colors of definitions and theorems, and the styling of
the true/false problems and the checkpoints (which is tied to the xml:ids of
those problems, kept in the handouts). The rest of those files does nothing on a handout page.
`assets/handouts.css` adds the rule that hides the placeholders and the dashed
outline of a workspace on the web page. It also gives the open blocks of a
handout the book's look: in the book, examples, checkpoints and proofs are
folded (knowls), and `custom.css` colors only those, so the handouts repeat
the olive panel and title of an example or checkpoint and the grey panel of a
proof. The Parsons problems get the colors and two-column layout they have in
the book (custom.css ties those to the ids of the book's `<paragraphs>`
wrappers, which a handout leaves out).

In the print preview, Runestone draws its problems a moment after the page
loads, and PreTeXt lays the pages out either before or after that. The plain
markup of a true/false part lists the nudge under each choice, so a layout
made before the drawing came out taller and squeezed the workspaces; that
markup's feedback and the caption under each problem are hidden in the print
preview, so the layout comes out the same either way.

For the projector, every block that holds a workspace is at least as tall as
the browser window below the navigation bar, and its workspace stretches to
fill it: in full screen, a block scrolled to the top fills the screen alone.
Scrolling always comes to rest at the start of a block (CSS scroll snapping),
so Page Down, the arrow keys or a presentation clicker step from one block to
the next. A true/false problem, a checkpoint or an example with parts stops at
its title and then at each part. A theorem's stop shows the theorem with its
proof space. A short block without a workspace, such as a definition, shares
the screen with the top of the block after it. PreTeXt gives a workspace a height only
in the print preview, so the script writes one rule per workspace size into
`assets/handouts-workspace.css` (generated and committed, like the handout
source) to give it its height on the web page as well. Neither touches the
print preview.

## Releasing a section

Each section of Chapters 1 to 9 carries a `component` attribute; the label is
the section's xml:id. The `web` target publishes a labelled section only if its
label is in the release list of `publication/student.ptx`:

```xml
<version include="
    sec-systems-of-linear-equations
    sec-elementary-operations
"/>
```

**To release a section after its lecture: add its label to the end of that
list, run the check below, and push to `main`.** The workflow rebuilds and
publishes the site.

```sh
python3 scripts/check-release.py --strict
```

- Release in book order. Skipping a section renumbers the sections after it,
  and a later section may refer back to the one skipped.
- Content without a `component` attribute is always published. Sections 10.1
  to 10.5 carry no label, so they are public whatever the list says; the
  outline Section 10.6 is labelled and withheld.
- `include=""` withholds every labelled section. Leaving the `<version>`
  element out publishes everything.
- Each staged chapter element carries the label of its *first* section, so the
  chapter, with its title and introduction, appears when that section is
  released and not before. No extra step is needed.

### Cross-references

A cross-reference from published content into withheld content is a PreTeXt
error and fails the build. `scripts/check-release.py` reads the source and lists

1. references from a section to a later section,
2. references from outside any section (a chapter introduction) into a section,
3. for the release list as it stands, every reference from published content
   into withheld content. This list must be empty.

In Chapters 1 to 9 the references of kinds 1 and 2 have been reworded to name
the later material in plain text ("when we study homogeneous systems in the
next chapter"). Write new forward references the same way. The script now
finds none.

### Before the first term: stage the other chapters

Withholding sections of Chapters 1 to 9 while Chapter 10 stays public does not
work yet, for two reasons:

- Chapter 10 refers back into the first nine, and each such reference becomes
  an error once its target is withheld (`check-release.py --released ""` lists
  59);
- with Chapters 1 to 9 hidden, Chapter 10 becomes "Chapter 1".

Both go away when Chapter 10 is staged too and the book is released from the
front. The sections of Chapter 10 are not labelled, so its chapter element would carry
a label of its own (`component="ch-orthogonality"`), added to the list when the chapter
is taught. Then start the term with `include=""`.

## The complete book

The `full` target builds every section, whatever the release list says. It is
published for the instructor at

    https://mahmadi-ops.github.io/MATH-53/full/

and rebuilt at every push to `main`, like the rest of the site. A section that
is not released yet can be read there.

- **No page links to it.** The student notes, the handouts and the projects
  are builds of their own, and none of them refers to this folder.
- **Search engines are told to skip it.** PreTeXt has no setting for this, so
  `scripts/unlist-full-book.py` adds
  `<meta name="robots" content="noindex, nofollow">` to every page of the
  build. Both workflows run it after the build, and again with `--check` on the
  staged site. If a page lacks the mark, or a page that students see links
  into the folder, the workflow stops and nothing is published.
- **It is unlisted, not private.** Anyone who has the address can open it, the
  folder is in the `gh-pages` branch, and the source of every section is in
  this public repository. It keeps unreleased sections out of sight; it does
  not keep them secret.

- **It has the Problems chapter, with solutions.** `source/ch-problems.ptx`
  carries the label `ch-problems`, which is not in the release list, so the
  student notes leave it out; `publication/publication.ptx` shows the solutions
  of every `<exercises>` division, which `publication/student.ptx` does not.

- **It has the learning companion.** A "Learning companion" button on every page,
  added after the build by `scripts/companion/build.py` (see
  [COMPANION.md](COMPANION.md)); the student notes do not have it.

To move it, change `deploy-dir="full"` on the `full` target in `project.ptx`;
the script reads the name from there. To stop publishing it, take the
`deploy-dir` away: the folder leaves the site at the next push.

## PDFs of the notes

Both books can be downloaded as a PDF, whole or one section at a time, like
the MATH 13 Winter 2027 notes (added December 2026). Every page of the student
notes and of the complete book has a **Book PDF** button in the navigation bar,
and the pages of a section have a **Section PDF** button before it. On a phone
the buttons are icons, and the section button shows the section number.

`scripts/build-site.sh` builds everything:

1. `pretext build --deploys --no-generate`, as before;
2. side by side, the two PDF targets of `project.ptx`: `print-student` (the
   student notes, with the release list) and `print` (the complete book);
3. for each, it copies the PDF beside its web book and runs
   `scripts/split_section_pdfs.py`, which cuts it into one file per section
   and writes `pdfs.json`, the list that `assets/custom.js` reads to show the
   buttons:

| Book | PDF | Sections |
| --- | --- | --- |
| Student notes (site root) | `math53-linear-algebra.pdf` | `section-pdfs/<section id>.pdf` |
| Complete book (`full/`) | `full/math53-linear-algebra-full.pdf` | `full/section-pdfs/<section id>.pdf` |

- **The student PDF follows the release list.** A withheld section is in
  neither the web book nor its PDF, and its section file appears on the push
  that releases it. The complete book's PDF always has every section.
- **Sections run on from one another** in the PDF, so on a page two sections
  share, each section's file blanks out the other's part: its text is removed
  and the area painted white, keeping the running head and the page number.
  The first section of a chapter keeps the chapter's heading and introduction.
  Numbers and page numbers are those of the book.
- **The PDF never blocks posting.** If a print build fails, or LaTeX reports
  an error, the web book deploys without that PDF (its buttons do not appear)
  and the log of the workflow says why. The usual cause is a figure without
  its print file: `pretext build print --no-generate` stops at the first one
  (see scripts/FIGURES.md, "Print versions"). The other is a TeX mirror that
  fails while the workflow installs packages: then `scripts/ci-latex-setup.sh`
  warns "still missing …" and names the files, and running the workflow again
  usually works.
- **The QR codes** that the PDFs print for videos and interactives point at
  the student notes, for both PDFs (`baseurl` in the publication files).
- The handouts and the projects have no PDFs and no buttons.

The image the workflows build in lacks a few LaTeX packages and fonts that
the PDFs need, so both workflows run `scripts/ci-latex-setup.sh` first; it
says which and why. Locally, `scripts/build-site.sh` needs a full TeX Live
(xelatex, TeX Gyre Pagella, Inconsolata, mathpazo) and takes about two
minutes.

## Deploying

Every deployed target has a `deploy-dir`: `.` for `web`, so the book stays at
the addresses it has now, then `handouts`, `projects`, and `full` for the
complete book. With a `deploy-dir` on `handouts` alone the CLI drops the book
from the site. The `site/` folder (it holds an empty `.nojekyll`) must stay:
without it the CLI generates a landing page of its own at the site root, and
that page lists every deployed target, the complete book included.

```sh
scripts/build-site.sh                                            # pretext build --deploys --no-generate, then the PDFs
python3 scripts/unlist-full-book.py                              # mark the complete book, check the links
pretext deploy --stage-only                                      # then look at output/stage
python3 scripts/unlist-full-book.py --check --site output/stage  # check what would be published
```

Both workflows run these steps in this order. Never run `pretext deploy`
without `--stage-only` from a branch, and never without the script: the
complete book would go out unmarked.
