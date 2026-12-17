# Interactive figures

All of the figures share `book-theme.css`, which imports `../custom.css` for the
book's self-hosted TeX Gyre Pagella font, olive and wine accents, and pale
backgrounds. A darker shade of the book's mustard distinguishes the third
vector in the volume diagrams and the middle spring in the oscillator.
`book-theme.js` fits same-origin book iframes to their content, including controls
and captions that wrap on small screens. Keep these files, `assets/custom.css`,
and `assets/fonts/` in their relative locations for offline use.

Older links with `theme=dark` or `theme=light` still work and now use the shared
book styling. Mathematical URL parameters and controls are unchanged.

## Math in the figures

The book's text is typeset by MathJax in its Pagella font, so math in a figure
is set the same way: variables in the Pagella italic, numbers and operators
upright, real subscripts. The figures do not load MathJax. `book-math.js` does
this from plain strings: in static HTML write `<span class="math">x₁ + y = 1</span>`;
in a string set by a script, put the math between dollar signs
(`"Since $a ≠ 1$, the lines cross."`) and write it with `BookMath.set(element, string)`,
or pass it to `scene.text(...)` for a label inside a picture. An underscore makes the
next character a subscript (`V_b`), for letters that have no Unicode subscript. Text in `<option>`
elements cannot be formatted and stays plain. The styles are in `book-theme.css`.

## Course geometry explorers

| Page | Book placement | Main idea |
|------|----------------|-----------|
| `line-family.html` | Section 1.1, after the example "One Family, All Three Cases" | The lines `x + y = 1` and `ax + y = b`: sliders for `a` and `b` show one solution, none, or infinitely many |
| `solution-set.html` | Section 1.1, after the parametric solution example | Two planes, a moving solution, and a third equation leaving a point, a line, or the empty set |
| `../demos/row-reduction-stepper.html` | Section 1.4, at the end of the subsection "The Three Possible Outcomes" | The reader chooses every elementary row operation on an augmented matrix; the page does only the exact arithmetic, records the steps in the book's notation, and says when the matrix reaches row-echelon form and reduced row-echelon form |
| `translated-solutions.html` | Section 2.3, in the example "Comparing a Homogeneous System with Its Non-Homogeneous Partner" | Scaling `v_1` moves along the line of homogeneous solutions; adding a particular solution `p` carries it to the parallel line `p + s v_1` |
| `transformation-geometry.html` | Section 3.1, before the first example | `T(x,y,z) = (x+2y, 2x+y)` sends the basis vectors to matrix columns and loses the z-coordinate |
| `shear-rotation.html` | Section 4.5, in the application "Rotating a Picture Using Only Shears" | A rotation through `θ` carried out as three shears `H_a V_b H_a`, with `a = −tan(θ/2)` and `b = sin θ` |
| `two-bases.html` | Section 5.2, after the example "Two Different Bases for the Same Subspace" | One vector `(x, y, 0)` of the xy-plane written as `x e_1 + y e_2` and as `(x − y) e_1 + y (e_1 + e_2)`, side by side |
| `kernel.html` | Section 5.3, after the example "The Null Space of A and the Kernel of T_A" | The kernel of `T_A : R^2 → R^3` as a line of inputs; inputs that differ by a kernel vector have the same output |
| `change-of-basis.html` | Section 7.4, in the same-vector/two-bases example | The grid and coordinates change while `(1,2)` stays fixed |

These figures also share `geometry-explorers.css` and `geometry-core.js`.
Each has labeled native controls, a prediction prompt, a silent captioned guide,
readable guided steps, keyboard camera rotation where applicable, reduced-motion
steps, and an SVG/text fallback when JavaScript is disabled. They use no external
runtime libraries. Static SVGs in `assets/images/` embed the book font and are
also supplied through the PreTeXt `<static>` element for print output.

See [authoring and checking these explorers](../../scripts/GEOMETRY-EXPLORERS.md)
for the mathematical invariants, preview commands, and asset refresh procedure.

## shear-rotation.html

`shear-rotation.html` (with `shear-rotation.js`) shows the factorization of the
rotation matrix into three shears from the Section 4.5 application,
`A = H_a V_b H_a` with `H_a = [1 a; 0 1]`, `V_b = [1 0; b 1]`, `a = −tan(θ/2)` and
`b = sin θ`. One slider sets `θ` from −90° to 90° in steps of 5°; the other applies
the shears one after another to a square picture with a letter F (0 = none,
3 = all three), and four buttons jump to the whole steps. Mustard arrows show how
the current shear moves the corners and the midpoints of the sides. The readout
gives `a` and `b`, the three factors (the one being applied is outlined), the
matrix applied so far and the rotation matrix. The guide plays the three shears in
order. Both axes use the same unit. The frame is compact (270 px wide at most) and the
window is fitted to the chosen angle, so that the sliders, the picture and the
caption fit on a phone screen together; a larger angle shows the picture smaller.

| Param | Meaning |
|-------|---------|
| `theta` | starting angle in degrees (default `60`), rounded to a multiple of 5 |
| `step` | starting number of shears applied, from `0` to `3` (default `0`) |

## two-bases.html

`two-bases.html` (with `two-bases.js`) belongs to the Section 5.2 example "Two
Different Bases for the Same Subspace". Two pictures show the xy-plane `H` of
`R^3` from above, one with the grid of the basis `e_1, e_2` and one with the
grid of `e_1, e_1 + e_2`. Sliders for `x` and `y` (from −2 to 2 in steps of 1/2),
or the round handle at the tip of the vector, move the same vector `(x, y, 0)` in
both pictures; olive and mustard arrows are the multiples of the two basis
vectors, completed to a parallelogram, and the readouts give
`(x, y, 0) = x e_1 + y e_2 = (x − y) e_1 + y (e_1 + e_2)` with numbers and a check.
Only the handle takes over touches, so the page still scrolls on a phone.

| Param | Meaning |
|-------|---------|
| `x`, `y` | starting entries of the vector (defaults `2`, `1`), rounded to the nearest half |

## kernel.html

`kernel.html` (with `kernel.js`) belongs to the Section 5.3 example "The Null
Space of A and the Kernel of T_A", with `A = [1 2; 2 4; −1 −2]` and
`T(x, y) = (x + 2y)(1, 2, −1)`. The upper picture is the domain `R^2` with the
kernel `Ker T = Nul A = Span{(−2, 1)}` as a wine line; the lower one is the line
of all outputs, marked by the coefficient `c = x + 2y`. Sliders for `x` (−3 to 3)
and `y` (−2 to 2) in steps of 1/2, or the round handle at the tip of the input,
move the input; two buttons slide it parallel to the kernel, which leaves the
output where it is, and one puts it on the kernel. The readout gives `T(x, y)`,
says whether the input is in the kernel, and names the dashed line of all inputs
with the same output.

| Param | Meaning |
|-------|---------|
| `x`, `y` | starting input (defaults `1`, `1`), rounded to the nearest half |

## line-family.html

`line-family.html` (with `line-family.js`) draws the fixed line `x + y = 1` and
the line `ax + y = b` for the system of the Section 1.1 example "One Family, All
Three Cases". Two sliders set `a` (from −3 to 3) and `b` (from −3 to 4) in steps
of 1/2, and three buttons jump to an example of each case. The page classifies
the system exactly, with fractions: one solution `((b−1)/(a−1), (a−b)/(a−1))`
when `a ≠ 1`, no solution when `a = 1` and `b ≠ 1`, and the whole line when
`a = b = 1`. The readout shows the derived equation `(a − 1)x = b − 1` for the
current values and checks the solution in both equations. Labels are placed to
stay clear of the lines, the axis numbers, and each other.

| Param | Meaning |
|-------|---------|
| `a`, `b` | starting values of the sliders (defaults `2`, `3`), rounded to the nearest half |

The sliders and buttons are native controls, so the figure works from the
keyboard; without JavaScript a text description of the three cases is shown.
The print version is `assets/images/ch1-line-family.svg` (and `.pdf`), built
from the PreFigure source `scripts/prefigure/ch1-line-family.xml`.

    line-family.html?a=1&b=3

## translated-solutions.html

`translated-solutions.html` (with `translated-solutions.js`) is the 3D companion
of the figure "The picture to remember" in Section 2.3. For the two systems of
the example there, it draws the line of homogeneous solutions `s v_1`, with
`v_1 = (−1, 1, 0)`, the parallel line of solutions `w = p + s v_1` of the
non-homogeneous system, and the vectors that relate them: `v_1` (thin, dark),
`s v_1` (thick, gray), the particular solution `p = (0, 0, −1)` (wine), their
dashed copies, which complete a parallelogram, and the sum `w` (olive).

A slider sets `s` from −2 to 2 in steps of 1/4. The guide plays the
construction in three captioned steps: scale `v_1`, slide `s v_1` along `p`,
then let `s` run over its range. A button replaces `p` by a second particular
solution, `(1, −1, −1)`; the parallelogram leans and the olive line stays where
it is. The readout substitutes `s v_1` and `w` into the two systems. The faint
rectangle is part of the plane `x + y = 0`, which contains both lines, and the
dots mark `s = −2, …, 2`.

| Param | Meaning |
|-------|---------|
| `s` | starting value of the slider (default `1.5`), rounded to the nearest quarter |
| `yaw`, `pitch` | starting camera angles in degrees (defaults `−156`, `18`) |

The scene uses the same drag, arrow-key, and slider camera controls as
`solution-set.html`. The drawing is wide and low, so on screens narrower than
480 pixels it is laid out in a smaller frame (400 by 212 instead of 560 by 260
units), which keeps the labels legible; the name of the plane is omitted there.
Labels are placed again whenever the picture appears or changes size, because
in the book it starts inside a closed solution. Without JavaScript the page shows
`assets/images/ch2-translated-solutions.svg`, which, with its `.pdf`, is also
the print version; both are written by
`scripts/make-translated-solutions-static.py`.

    translated-solutions.html?s=-1&yaw=-135&pitch=12

## planes.html

`planes.html` draws up to three equation planes in `R^3` and the set of points
common to the visible planes. Section 1.4 embeds it six times: once for each
outcome of row reduction (one point, no solution, a line), and three times in
the example "Three Ways to Have No Common Point" (three parallel planes, two
parallel planes crossed by a third, and three planes meeting pairwise in
parallel lines). The system comes
from the URL and everything else is computed in the page by exact row
reduction with rational arithmetic: the solution set (empty, a point, a line,
or a plane), the parametric form of a solution line, the dashed pairwise
intersection lines, and the substitution checks in the readout.

| Param    | Meaning                                                                 |
|----------|-------------------------------------------------------------------------|
| `sys`    | rows `a,b,c,d` for `a x1 + b x2 + c x3 = d`, separated by `:` (≤ 3 rows); entries may be integers, decimals, or fractions such as `5/3` |
| `center` | center of the viewing box (default: the solution point, the point of the solution line nearest the origin, or the origin) |
| `radius` | half-width of the viewing box (default `3`)                             |
| `yaw`, `pitch` | starting camera angles in degrees (defaults `38`, `24`)           |
| `vars`   | three variable names (default `x₁,x₂,x₃`)                               |
| `param`  | name of the free parameter on a solution line (default `s`)             |

Each plane has a checkbox; hiding a plane removes its equation, so the readout
always describes the solution set of the visible equations (hide one plane of
an inconsistent system to see the line the other two share). When the common
solutions form a line, a slider moves a point along it and the readout checks
every visible equation at that point. The scene uses the same drag, arrow-key,
and slider camera controls as `solution-set.html`, shares `geometry-core.js`,
and has a text fallback without JavaScript; PreTeXt supplies the static SVGs
in `assets/images/ch1-*-planes.svg` for print.

    planes.html?sys=1,1,2,-1:2,1,3,0:0,-2,1,2&radius=3&yaw=38&pitch=24

## row-reduction-stepper.html

`../demos/row-reduction-stepper.html` (with `../demos/js/row-reduction-stepper.js`
and `../demos/css/row-reduction-stepper.css`) is the figure at the end of the
subsection "The Three Possible Outcomes" in Section 1.4. It lives beside the
counterexample builders in `assets/demos/` and uses this directory's
`book-theme.css`, `book-theme.js` and `book-math.js`.

The reader chooses each elementary row operation: Interchange, Scaling (a nonzero
`k`) or Replacement, the rows, and `k` as an integer or a fraction such as `-2/3`.
The page does the arithmetic with exact fractions and never suggests or performs
a step. The history writes each step in the book's notation (`r₁ ↔ r₂`,
`(1/3)r₂`, `−2r₁ + r₃`, with fractions stacked as in the worked examples), and
Undo and Reset take steps back. The page says when the matrix reaches
row-echelon form and when it reaches reduced row-echelon form, and marks the
pivots then; it then asks whether the system has no solution, a unique
solution, or infinitely many, and confirms or corrects the answer with the
reasoning of the Existence and Uniqueness theorem. If a replacement puts a
nonzero entry back where the reader had made a zero in a pivot column, the page
says so and lets the step stand.

The menu holds the three worked systems of that subsection (`eg-unique-solution`,
`eg-no-solution-rr`, `eg-infinitely-many-rr`) and "Enter your own", for an
augmented matrix with up to 4 rows and 6 columns.

| Param | Meaning |
|-------|---------|
| `mat` | starting augmented matrix: rows separated by `:`, entries by `,`; integers, fractions such as `5/3`, or expressions in up to three parameters such as `2a-1`, `a^2*b` or `1/(h-2)`; at most 4 rows and 2 to 6 columns, the last one for the constants. Each entry is read on its own, so `p` in one entry and `i` in the next are two parameters, not π; the page writes products with `*` (`l*n`, never `ln`, which reads as a logarithm) |

    ../demos/row-reduction-stepper.html?mat=1,2,-1,0:2,4,1,3

All controls are native and labeled, each step is announced in a status region,
and without JavaScript the page gives the three starting matrices as text. The
print version is the screenshot
`generated-assets/preview/int-row-reduction-stepper-preview.png` beside the QR
code; `python scripts/check-row-reduction-stepper.py --write-preview` rewrites it.

## eigenvectors.html

`eigenvectors.html` introduces the geometry in Section 8.1 using the matrix
`A = [[1, 2], [3, -4]]`. In a six-second, one-shot animation, `(2, 1)` doubles
to `(4, 2)`, then `(-1, 3)` reverses and stretches to `(5, -15)`. Both vectors
stay on their original lines. Each plot uses its own fixed, uniform coordinate
scale; the intermediate frames illustrate the change, not matrix powers.

Play/Pause, Replay, Start, Result, and a keyboard-operable progress slider let
readers inspect the motion. With reduced motion enabled, the final result
appears immediately and playback becomes a static “Show result” action. With
JavaScript disabled, the final SVGs and explanations remain visible. The page
uses the shared book theme and has no third-party runtime dependencies. A
screenshot of the final plots is tracked at
`generated-assets/preview/int-eigenvector-geometry-preview.png` for print output.

## axb.html

`axb.html` is an interactive figure with no third-party runtime dependencies for
matrix transformations `T(x) = Ax` with `m, n ≤ 3`. It is laid out and drawn like
`eigenvectors.html` (Figure 8.1): a header with `T(x) = Ax` and the matrix, a row
of buttons, and one tinted card per picture (olive for the input, wine for the
output). Each card has a heading with the current vector (`x = (2, 1)`,
`b = (2, 3)`), the picture, and two lines under it: what the picture is, and what
the coloured subspace in it is. The pictures have thin axes, numbered tick marks
in 2D, plain arrows with their coordinates at the tip, and no background grid or
glow. A 3D picture keeps its box, rotates slowly when left alone, and can be
turned by dragging; `Reset view` puts it back.

Both the input vector `x` and the output vector `b` are draggable (`b` snaps to
the range; dragging it off the range dims `x`, and the cards say "no x gives this
b" and "not in the range: no solution"; otherwise a solver finds the nearest
input). The `x` handle is keyboard-operable (Tab, then arrow keys; Shift for whole
steps) and changes are announced via an ARIA live region. `Animate` carries `x`
once around a loop. With `prefers-reduced-motion` the 3D pictures do not rotate
by themselves. `window.axbState()` returns the current `x`, `b` and whether the
equation is consistent, for browser checks.

Text is formatted by `book-math.js`. The entries of the matrix are shown as
written (`1/3` stays `1/3`); the moving vectors are shown with at most two
decimals, except that a nonzero coordinate that would round to 0 keeps two
significant digits (`b = (0.00001, 1)` for `1/100000,0:0,1` at `x = (1, 1)`, not
`(0, 1)`). While `x` is known exactly (where it starts, and after steps of the
arrow keys, which are 1/4 or 1), `b = Ax` is computed with exact fractions for
the labels, so a coordinate is shown as 0 only when it is 0; after a drag or the
animation, a coordinate within the rounding error of the decimals is shown as 0
(December 15, 2026).

## URL parameters

| Param  | Meaning                                                        |
|--------|----------------------------------------------------------------|
| `mat`  | matrix rows separated by `:`, entries by `,` (e.g. `1,0:1,1:0,1`); entries are integers, decimals or fractions (`1/3`, `-2/5`, `.5`) |
| `x`    | initial input vector (e.g. `-1,2`, or `3,-1/3`)                |
| `range`| axis range of both views (default `5`)                         |
| `show` | `true` shows the solution set of `T(x)=b` in the input picture (deep wine) |
| `lock` | `true` constrains dragging of `x` to the solution set          |

The range of `T` is always drawn in the output picture (olive green): a line, a
plane, or, when the map is onto, a pale olive panel behind the whole picture. A
plane in the 3D output picture is drawn as its whole cross-section with the box
`[-range, range]^3`, and in that case `x` is kept where `b = Ax` stays inside the
box (dragging pulls `x` back toward the origin, an arrow key stops at the wall,
the animation loop shrinks to fit, and a starting `x` whose image lies outside is
pulled back too). So `b` never reaches past the drawn part of the plane. With
`lock`, `x` stops at the wall of the input box instead of being clamped entry by
entry, so it never leaves the solution set. Null space, column space, rank, and
the particular solution are computed in-page by row reduction, so any small
matrix works unmodified. The row reduction is exact: the entries are read as
fractions (with `BigInt`), so `1/3,1/2:2/3,1` has rank 1 (its columns are
proportional) and `1/100000,0:0,1` rank 2; earlier the entries were read as
decimals and reduced with a tolerance, which got both wrong once the companion
had rounded them to four decimals (fixed on December 15, 2026). Decimals are
used only to draw: the orthogonal bases of the range and the null space are
found exactly and scaled exactly before they become unit vectors, and a solution
of `Ax = b` for a dragged `b` comes from the exact `E` with `EA = R`, the reduced
form. For example

    axb.html?mat=1,2,-1:2,4,-2&x=1,1,1&show=true

## columns.html

`columns.html` is a companion single-pane figure for column space and rank:
it draws every column of an `m x n` matrix (`m ≤ 3`, any `n`) as a vector in
`R^m`, computes the pivot columns in-page by row reduction, highlights them
(olive green) against the non-pivot columns (grey), and shades their span — the
column space — in olive green (a line, a plane patch, or a full-pane tint when
`Col A` is all of `R^m`). Same manim styling and behaviors as `axb.html`:
eased build-in (columns appear one at a time, then the span), replayable via
the animate button, ambient rotation and drag-to-rotate for 3D, and
`prefers-reduced-motion` support.

| Param  | Meaning                                                        |
|--------|----------------------------------------------------------------|
| `mat`  | matrix rows separated by `:`, entries by `,`                   |
| `range`| axis range (default: auto from the largest entry)              |

    columns.html?mat=1,2,1,3,2:1,3,6,0,2:3,7,8,6,6&range=9

## volume.html

`volume.html` illustrates vol P(u,v,w) = |det[u|v|w]|: the parallelepiped
spanned by three draggable vectors in `R^3`, with the base parallelogram
shaded, the normal `n = u x v` drawn, the dashed height drop from the tip of
`w`, and a live readout of base area, height, determinant, and volume.
Params: `u`, `v`, `w` (comma-separated vectors), `range` (default 5).
It shares the book styling and behaviors (build-in, replay, drag-rotate,
reduced motion) of the other demos.

    volume.html?u=2,0,0&v=1,2,0&w=0.5,0.5,1.5

## jacobian.html

`jacobian.html` shows the Jacobian determinant of `T(x) = Ax` as a volume
factor: a slider (and looping animate button) morphs the identity into `A`
through `A_t = (1-t)I + tA`, carrying the dashed unit cube to the
parallelepiped with edges `A_t e_1, A_t e_2, A_t e_3`, while a readout
tracks `det A_t` = volume of the image box. Params: `mat` (3 rows), `range`
(default: auto).

    jacobian.html?mat=2,1,0:0,3,0:0,0,1

## springs.html

`springs.html` shows two carts joined by three springs, with buttons for general
motion, each normal mode, and their sum. The carts and their displacement traces
use olive green and deep wine; the middle spring uses mustard when active and
grey when its length stays fixed. Play/Pause and the reduced-motion preference
retain their existing behavior.

Static previews in `generated-assets/preview/` use the same typography and colors.
