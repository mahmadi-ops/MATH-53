# Mini-projects

Group projects for MATH 53: one web page per project with live Sage cells, and
one printed packet per project. Groups have five members; each member leads one
part and a second member checks and initials it.

**Answer keys and rubrics do not belong in this repository. It is public.**

| File | What it is |
| --- | --- |
| `source/projects.ptx` | the list of projects, which is the landing page; the due date is here |
| `source/projects/proj-NAME.ptx` | one project |
| `publication/projects.ptx` | settings of the `projects` target, published under `projects/` |
| `assets/projects.css` | the look of the project pages, on top of `custom.css` |
| `assets/projects/NAME-packet.pdf` | the printed packet (generated) |

```sh
python3 scripts/make-project-packet.py NAME    # the packet; needs xelatex
pretext build projects --no-generate           # the web pages
```

## The shape of a project

A project is a `<section>`, and stays on one page: Sage links only cells that
are on the same page. Its subsections have the ids `XX-how`, the background,
`XX-start`, `XX-part-a` to `XX-part-e`, `XX-finish`, `XX-hand-in` and
`XX-further`, with a prefix `XX-` of its own. The questions of a part are the
`<task>`s of one `<activity>`.

- **No part waits for another.** A part states what it uses from the others, and
  its cells need only Cell 1 (the data).
- **Every packet has 14 pages**: cover, background, Start Together, two pages
  for each part, Finish Together. One Gradescope assignment then serves every
  project. `make-project-packet.py` stops if the count is wrong; change the
  `workspace` values and run it again. Run it for every project when the due
  date or the script changes.
- **Points**: 2 for Start Together, 5 for each part, 3 for Finish Together. In a
  part, 3 are for correct work with reasons, given for the part as a whole, 1 for
  the Sage line and its result, and 1 for the question that begins "In words".
- **Sage cells**: the first line names the cell (`# Cell B2: ...`), because the
  packet refers to it by name. A line that students write is marked
  `# your turn:`, followed by `# How:` with the code on a small separate example
  that does not give the answer away. Cell 1 of a project with a long data set is
  named in `assets/projects.css`, which gives it a scrolling box.
- The instructions `<?packet newpage?>`, `<?packet sage?>` and
  `<?packet web-only?>`, and `workspace` on a task, are for the packet only. The
  script's own description says what they do.
- A reference inside a project needs `text="custom"` or `text="title"`: the
  packet has no numbers for figures and theorems.

## The data

| Project | Data | Source |
| --- | --- | --- |
| Counting Walks | the karate club: 34 members, 78 friendships | Zachary 1977 |
| Robot Arms | lengths, ranges and speeds of three Mitsubishi RH arms | Mitsubishi Electric specification sheet |
| Molecular Clocks | 895 sites of mitochondrial DNA from five apes | Brown et al. 1982 |
| Finding Relatives | 14 people at 1000 SNPs, without names | International HapMap Project |
| Seeing Inside | readings computed from three invented pictures | made for the project |
| Ranking Teams | 108 conference games, WCC men's season 2025-26 | ESPN results |

The full references are at the end of each project.

## Figures

PreFigure diagrams with annotations, as in the book (see `scripts/FIGURES.md`),
but extracted from the `projects` target:

```sh
pretext generate prefigure -t projects -x FIGURE_ID
```

`build-book-figures.py` reads the book only. It still embeds the book's font in
the project figures on a full run, since it looks through all of `source/`.
`scripts/make-karate-figure.py` writes the figure of the karate club from the
list of friendships in Cell 1 of Counting Walks.
