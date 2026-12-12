# The search companion

A "Search the notes" button in the lower-right corner of every page of the
complete book (`full/`). It opens a panel beside the text that does two
things and nothing else:

- **Ask a question.** A student types a question ("What is a free
  variable?", "Can a system have exactly two solutions?") and gets the three
  parts of the notes that answer it best: definitions, theorems, remarks,
  proofs and paragraphs of the text.
- **Find a similar example.** A student pastes the problem they are working
  on and gets the three examples of the notes most like it.

Each result is shown as it is in the notes (title, number, the statement
with its mathematics typeset) with a link that opens it in place, unfolded.
The companion never writes an answer: it only finds and shows the notes.
Nothing typed is sent anywhere and there is no account, key or sign-in: the
search runs in the reader's browser.

**Status (December 2026): a prototype.** It is in the complete book only, and
it searches Chapters 1 and 2. The student notes, the handouts and the projects
do not have it.

## How it works

At build time, `scripts/companion/build.py`

1. cuts the built pages of the chosen chapters into *units*
   (`extract.py`): every example (its statement), definition, theorem
   (statement), proof, remark, and runs of the section's own paragraphs of up
   to about 120 words. A definition of several terms in a list (Definition
   1.33: pivots, basic variables, free variables) is also searched item by
   item. Figures, interactive pages, Sage cells and checkpoints are left out,
   and so are the answers and feedback of the true/false problems. It also
   collects the defined terms and the chapter and section titles of the whole
   book (see "Questions about other chapters" below).
2. embeds every unit with a small sentence-embedding model,
   [bge-small-en-v1.5](https://huggingface.co/BAAI/bge-small-en-v1.5)
   (the 8-bit ONNX build `Xenova/bge-small-en-v1.5`, about 34 MB), using
   [transformers.js](https://github.com/huggingface/transformers.js) in Node
   (`embed.js`). The model files are downloaded from Hugging Face at a fixed
   revision and checked against their published hashes.
3. writes `full/companion/`: the page (`index.html`, `companion.js`,
   `companion.css`, `core.js`), the index (`index.json`, about 180 KB for
   Chapters 1 and 2), the model, and the ONNX runtime's WebAssembly (`vendor/`,
   about 14 MB). About 50 MB in all. transformers.js itself (0.6 MB) is
   loaded from the jsdelivr CDN, as MathJax is, at the version pinned in
   `package-lock.json`: served from the site, its minified bundle trips
   GitHub's secret scanning (a false "Mistral AI API key"), which then
   refuses the push to `gh-pages`.
4. adds one line, `<script data-companion="search"
   src="companion/launcher.js" defer>`, to every page of `full/`.
   `launcher.js` draws the button and the panel.

In the browser, the first search downloads the model and the runtime (about
50 MB, once; the browser keeps them). The question is embedded by the same
model, and the units are ranked by how close their meaning is, blended with
the words they share (BM25; weight 0.1 for questions, 0.03 for problems). The same file,
`site/core.js`, does the text handling and the ranking at build time and in
the browser, so both sides treat text alike. If the model cannot start on a
device, the companion falls back to matching words.

When the best match is weak, the results are still shown, under a line
that says so.

### Questions about other chapters

A question about a later chapter ("How do I find the inverse of a matrix?")
still finds something in Chapters 1 and 2, so the companion also checks the
question against the terms of the chapters it does not search: the defined
terms (`<dfn>`) and the chapter and section titles of the whole book. If the
question uses one of them and the best match is not strong, the companion
says where the topic is: *This looks like a question about a topic of Chapter
4 ("inverse of a matrix"). The search covers Chapters 1 and 2 only for now.*
A term is left out if a searched chapter defines it or uses it three times or
more, or if it is too common a word to point anywhere (the list `GENERIC` in
`site/core.js`). The list is rebuilt at every build, so it shrinks by itself
as chapters are added.

Opening a result unfolds the example or proof it points to and scrolls to it.
If the panel would hide part of the text (on screens narrower than about
1800 px, so on most laptops), it steps aside; the button brings it back with
its results.

## Building it

`scripts/build-site.sh` runs it after the PDFs, so both workflows build it.
It is an extra, like the PDFs: if it fails (for instance, Hugging Face cannot
be reached), the book deploys without it and the log says why. It needs Node
(both workflows set it up) and installs transformers.js from
`scripts/companion/package-lock.json` with `npm ci`.

```sh
pretext build full --no-generate
python3 scripts/companion/build.py                     # Chapter 1, model from Hugging Face
python3 scripts/companion/build.py --chapters 1 2 3    # more chapters
python3 scripts/companion/build.py --model-dir DIR     # model files already on disk
python3 scripts/companion/build.py --remove            # take it out of the build
```

Then look at a page of `output/full` through a local server (the model will
not load from a page opened straight off disk):

```sh
cd output && python3 -m http.server 8000     # http://localhost:8000/full/
```

To see how well it finds things, run the sample questions and problems of
`check.js` against a build:

```sh
node scripts/companion/check.js output/full/companion
```

It prints, for each query, where the expected unit landed. On Chapters 1
and 2, with the published model (December 12, 2026): 34 of 35 questions and
31 of 35 problems have an expected unit in the top three (29 and 27 in first
place), and all 10 off-topic queries come out weak, the ones about later
chapters with the right chapter named. Add queries for each new chapter;
while a chapter is not searched, its questions belong with the off-topic
ones.

Two choices were made on these queries when Chapter 2 was added: the start
of an example's solution is no longer embedded with it (it helped on Chapter
1 alone, and hurt on Chapters 1 and 2), and the search prefix of the bge
model is put in front of problems as well as questions.

## Adding chapters, and opening it to students

- **More chapters:** add them to `--chapters` in `scripts/build-site.sh`
  (the panel's label, "Chapters 1 and 2", follows), and add their queries to
  `check.js`. Nothing else is tied to particular chapters.
- **The student notes:** run `build.py` on `output/web` as well (it takes
  `--site`). It reads only the pages that are built, so it follows the
  release list by itself. Two things to settle first: the first search costs
  each student a 50 MB download, and the panel's button would then sit beside
  the Socratic tutor's on the problems pages (`launcher.js` moves it up when
  that button is there).

## Files

| File | What it does |
| --- | --- |
| `scripts/companion/build.py` | Builds the companion into a book (see above) |
| `scripts/companion/extract.py` | Cuts built pages into units |
| `scripts/companion/embed.js` | Embeds the units (Node) |
| `scripts/companion/check.js` | Sample queries and expected results |
| `scripts/companion/site/core.js` | Text handling and ranking, shared by build and browser |
| `scripts/companion/site/index.html`, `companion.js`, `companion.css` | The companion page |
| `scripts/companion/site/launcher.js` | The button and panel on the book's pages |
| `scripts/companion/package.json`, `package-lock.json` | transformers.js 4.3.2, pinned (the build uses it in Node; the browser gets the same version from the CDN) |
