Static graphs use the book's olive (`#4A5D23`), wine (`#5E011C`), dark mustard
(`#876801`), neutral greys, and pale olive/wine fills. Photographs and pixel
matrices keep their original data values and colors. Figure captions and image
descriptions name the corresponding accents.

To regenerate the 72 PreFigure diagrams, two TikZ figures, and recognition
mind map with the book's fonts, use Python 3.12, Node 22+, XeLaTeX, and Cairo:

```sh
pip install -r requirements.txt -r scripts/requirements-figures.txt
python scripts/build-book-figures.py
pretext build web --no-generate
```

Both GitHub workflows build with `--no-generate` and publish the committed,
reviewed figure files and interactive previews. Regenerate and commit these
assets with their sources using the authoring command above. Publication does
not require the figure-rendering dependencies or a browser download.
Use `--skip-mindmap` during authoring to reuse the committed mind-map SVG when
only other static figures have changed.
The builder first refreshes the interactive QR metadata required by PreTeXt's
figure extraction; QR codes keep their normal black-and-white styling.
The builder restores the original OTF fonts from the book's self-hosted WOFF2
files into the ignored `.cache/figure-theme/` directory. A process-local
Fontconfig configuration gives XeLaTeX and Cairo the same Pagella font.
PreFigure's Node renderer uses the official MathJax Pagella font through the
scoped `figure-math-font.cjs` preload; installed library sources are unchanged.
The same preload gives the arrow of `\vec` the measure it had before version 4.1
of that font, so that no gap opens in front of the letter under the arrow;
`assets/custom.js` does the same for the formulas of the web pages.
The math rendering and accessible SVG variants retain their normal PreFigure
pipeline. The TikZ preamble uses Pagella text and Palatino math.

Standalone SVG charts embed subset Pagella fonts because an image cannot
inherit its containing page's stylesheet. After editing a standalone chart,
`python scripts/build-book-figures.py --embed-only` reapplies its font/palette
without changing any curve paths, points, or axes. The mind-map authoring
component uses locally installed, pinned browser dependencies during export;
its generated `support.js` remains unchanged.

`--xmlid FIGURE_ID` limits regeneration to a particular generated figure.
Commit the source and generated SVG/PDF assets together. The three live Sage
plots use the same accents and a serif stack headed by Pagella; remote Sage
servers fall back to Palatino or DejaVu Serif when Pagella is unavailable.

The chapter-one plane diagrams use the actual equations from the row-reduction
examples, with scalar equations and their common points or lines; three more
(`ch1-parallel-planes.svg`, `ch1-two-parallel-planes.svg`, `ch1-prism-planes.svg`)
are the print versions of the interactive figures in the example "Three Ways to
Have No Common Point". Regenerate them with
`python scripts/make-chapter-one-planes.py`, then use `--embed-only` as above to
embed the book fonts, and `python scripts/make-image-pdfs.py` to write the PDF
beside each of the six SVGs (see "Print versions" below). Direct plane labels and highlighted common solutions identify
what each drawing represents; the inconsistent example includes a slice at x1=0
to separate the pairwise intersections. The script checks that its plane vertices and highlighted
solutions satisfy the corresponding equations.

PreTeXt cannot take a `<prefigure>` inside the `<static>` element of an
`<interactive>`, so the print version of a 2D interactive figure is kept as a
standalone PreFigure diagram in `scripts/prefigure/NAME.xml` and referenced from
`<static>` as `images/NAME`. `python scripts/build-book-figures.py --standalone`
builds every such diagram into `assets/images/NAME.svg` and `NAME.pdf` with the
book fonts (a full run of the script does this too). At present there are four:
`ch1-line-family`, for the two-line explorer of Section 1.1,
`ch4-shear-rotation`, for the three-shear explorer of Section 4.5,
`ch5-two-bases`, for the two-bases explorer of Section 5.2, and
`ch5-kernel`, for the kernel explorer of Section 5.3.

## Print versions

`pretext build print --no-generate` is the test: it stops at the first figure
whose print file is missing. Three kinds of file have to be committed for it.

**Images.** LaTeX cannot read an SVG. Name an SVG image in the source without
its extension, `<image source="images/NAME">`; the web build then reads
`assets/images/NAME.svg` and the print build `NAME.pdf`. A source that says
`NAME.svg` stops the print build. For the SVGs that no other generator writes a
PDF for (the six chapter-one plane drawings, the three `*-static.svg` pictures
of the geometry explorers, and the recognition mind map),

```sh
python scripts/make-image-pdfs.py            # all ten, or name some: ... ch1-unique-planes
python scripts/make-image-pdfs.py --check    # no browser: does every image have its files?
```

prints each SVG from headless Chromium on a page of its own size, so the PDF
shows what a browser shows. cairosvg is not used for these: it draws the white
halo of the labels over the letters and has no glyphs for the subscripts in
`x₁, x₂, x₃`. Run the script after regenerating one of those SVGs and commit the
PDF with it.

**Interactive figures.** An `<interactive>` with a `<static>` child prints that
image. One without it prints a screenshot,
`generated-assets/preview/ID-preview.png`, beside its QR code, and both must
exist. The check script of each such figure writes the screenshot:

```sh
python scripts/check-counterexample-diagonalization.py --write-preview
python scripts/check-counterexample-orthonormal-columns.py --write-preview
python scripts/check-predict-transient-growth.py --write-preview
python scripts/check-row-reduction-stepper.py --write-preview
pretext generate qrcode -x int-row-reduction-stepper     # the QR code of a new figure
```

The two challenges of Section 8.2 are shown as a reader first meets them, with
nothing filled in.

**Videos.** A YouTube video prints its thumbnail,
`generated-assets/youtube/ID.jpg`. The one for `video-feynman-lecture` is a
stand-in, PreTeXt's generic play-button picture, made where YouTube could not be
reached; `pretext generate youtube -x video-feynman-lecture` replaces it with
the video's own thumbnail. (Giving the video `preview="generic"` instead would
also hide the player on the web page behind a picture that has to be clicked.)

## Asymptote figures

Nineteen figures are drawn with Asymptote. Fifteen are in Chapter 10: `fig-length-r3`
(Section 10.1: a vector in R^3, its shadow on the floor and the two right
triangles that give its length), `fig-plane-normal-line` (Section 10.2: a
plane through the origin and its normal line, with a right-angle marker that is
a true square in space, one side along the line and one inside the plane; draw
the side that lies in the plane too, or the square looks open),
`fig-complement-plane-r3` (Section 10.2: the plane spanned by (1, 1, 0) and
(0, 1, 1), its normal vector (1, -1, 1) and the line it spans), and four in
Section 10.3: `fig-projecting-onto-line-r3` (b = (2, 3, 5) projected onto the
line spanned by w = (2, 1, 1)), `fig-projection-plane` (a vector, its
projection onto a plane and the perpendicular part, without coordinates),
`fig-projecting-onto-plane` (b = (1, 2, 3) projected onto the plane spanned by
(1, 1, 0) and (1, -1, 2)) and `fig-distance-point-plane` (the same plane and
vector, with the lengths of the three sides of the right triangle). In the first
three the perpendicular part is a dashed arrow from the tip of the projection;
in the last it is a solid segment, because it is a distance. The camera is
chosen so that the right triangle is seen nearly face on. Five are in Section
10.4: `fig-gram-schmidt-step2-3d` and `fig-gram-schmidt-step3-3d` (the two
subtractions of Gram-Schmidt for (2, 0, 0), (1, 2, 0), (1, 1, 2), whose output
lies along the axes so that the steps are easy to read), `fig-qr-read-backwards`
(the same vectors written in terms of u1, u2, u3), and `fig-qr-cube-shear` and
`fig-qr-cube-rotate` (the unit cube under R and then Q for the matrix of
`eg-qr-unit-cube`; both use the camera (3.5, -5, 4.5), so they can be compared).
Three are in Section 10.5: `fig-least-squares-geometry` (a plane Col A without
coordinates, b above it, the closest point A x_* with the residual at a right
angle, and another point A x joined to b by a longer dashed segment), and
`fig-least-squares-dependent-output` and `fig-least-squares-dependent-input`
(the example with dependent columns: the three columns in one plane with b and
the closest point, and the line of least-squares solutions parallel to Nul A).
The other four
are in Section 5.1: `fig-plane-subspace`
(a plane through the origin with two vectors and a linear combination of them),
`fig-line-through-origin-subspace` (the line of the example "A Line through the
Origin Is a Subspace", with two of its vectors and a linear combination), and
`fig-diagonal-line-subspace` and `fig-plane-x-equals-y-subspace` (the line
x = y = z and the plane x - y = 0 of the example "Examples of Subspaces of R^3").
The code of each is in the source, in an `<asymptote label="asymptote-...">`
element, and follows the MATH 13 book: `import graph3`, vector rendering for
print (`settings.render=0` unless the output is HTML), an `addBox` call to leave
room in the interactive viewport, and the book's colours. The lettering is set
in Palatino (`mathpazo`) at 13 pt so that it stays readable on a phone; column
vectors in labels need `amsmath` and are set at 10 pt.

The web version of each is a WebGL page that the reader can rotate
(`generated-assets/asymptote/asymptote-plane-subspace.html` and so on); the
print version is the PDF beside it. Both are committed, because the deploy build
does not generate assets. To regenerate them, for each figure:

```
pretext generate asymptote -x fig-plane-subspace
pretext generate asymptote -x fig-plane-subspace -t print
```

By default PreTeXt sends the code to the Asymptote server. Where that server
cannot be reached but `asy` is installed, add `asy-method="local"` to the
`<project>` element of `project.ptx` for the two commands and remove it again.
(The Chapter 10 figures were made this way, with Asymptote 2.87 from the
Ubuntu package `asymptote`.) In vector output a label at the very edge of the
picture can be cut off; an `invisible` stroke just beyond it makes room.

## Annotations

Every PreFigure diagram in the book, 65 in the source and 4 standalone ones in
`scripts/prefigure/`, has an `<annotations>` block: related elements are grouped
with `<group at="...">` and each handle gets a spoken description. Every 2D
graph that is not interactive is a PreFigure diagram; that includes the
decision-boundary schematic and the two charts of the recognition section
(`pf-decision-boundary`, `pf-recognition-score-distributions`,
`pf-recognition-accuracy-curve`), which used to be a TikZ picture and two SVG
files. Where the geometry matters, `dimensions` is chosen so that one unit has
the same length on both axes:
(width - 2 margins)/(x range) = (height - 2 margins)/(y range).
A `<line>` with arrows needs an integer `thickness`.

### Two things `diagcess.js` gets wrong

An annotated diagram is shown in the web version by `diagcess.js`, which rewrites
the SVG in the browser. Two of its rewrites misfire, and neither shows in the SVG
or PDF files themselves, only on the page:

- **A label with stretchy delimiters loses its place.** `\begin{bmatrix}`,
  `\left\{`, `\left(` and the like make MathJax nest an `<svg>` inside the
  label's `<svg>`, and the script then drops the label's position, so the label
  lands in the top left corner. Do not put such delimiters in a label of an
  annotated diagram. The squares in "The Matrix of a Linear Transformation" draw
  their column vectors from primitives instead: one label per entry and two open
  `<polygon>`s for the brackets.
- **Arrowheads at the start of a line point backwards.** PreFigure draws them as
  the end marker inside a rotated group, and the script applies the rotation
  twice. `fix_start_markers` in `build-book-figures.py` rotates the path data
  itself in every `*-diagcess.svg`; it runs with every figure build, including
  `--embed-only`.

Check a new diagram on the built page, not only as a file.
