#!/usr/bin/env bash
# Build the deployable site: every deployed target, then the PDFs of the two
# books, each beside its web book, whole and cut into one file per section.
#
#   output/web   (the student notes, site root)
#       math53-linear-algebra.pdf          from the print-student target
#       section-pdfs/<section id>.pdf
#       pdfs.json
#   output/full  (the complete book, full/)
#       math53-linear-algebra-full.pdf     from the print target
#       section-pdfs/<section id>.pdf
#       pdfs.json
#
# Added December 2026 so that the notes can be downloaded whole or section by
# section, like the MATH 13 Winter 2027 notes.  assets/custom.js reads
# pdfs.json and puts a "Book PDF" button in the navbar, and a "Section PDF"
# button on a section's pages.  The student PDF follows the release list of
# publication/student.ptx, exactly as the web book does.
#
# The PDFs are an extra.  If one cannot be built cleanly, its web book still
# deploys, without that PDF, and custom.js then shows no PDF buttons there.
# Posting notes never waits on LaTeX.  Both workflows run this script in
# place of `pretext build --deploys --no-generate`, then
# scripts/unlist-full-book.py as before.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# The web targets, exactly as the workflows built them before.
pretext build --deploys --no-generate

# The two LaTeX builds are independent, so they run side by side.  pretext
# does not keep LaTeX's log, but it echoes xelatex's console output, so each
# transcript is kept: a LaTeX error is a line beginning with "! " there, and a
# finished run ends with "Output written on main.pdf".  A LaTeX abort can
# leave a truncated PDF behind while pretext still reports success, so both
# are checked.  The build folder is emptied first, so that a PDF from an
# earlier run is never mistaken for this one.
mkdir -p output
for target in print-student print; do
    rm -rf "output/$target"
    ( status=0
      pretext build "$target" --no-generate > "output/$target-build.log" 2>&1 || status=$?
      echo "$status" > "output/$target-build.status" ) &
done
wait

# place TARGET WEB_DIR PDF_NAME TITLE
place() {
    local target="$1" web="$2" name="$3" title="$4"
    local log="output/$target-build.log"
    local status built
    status="$(cat "output/$target-build.status" 2>/dev/null || echo 1)"
    built="$(find "output/$target" -maxdepth 1 -name 'main.pdf' -print -quit 2>/dev/null || true)"
    rm -rf "$web/section-pdfs" "$web/$name" "$web/pdfs.json"

    echo "== $target -> $web/$name"
    if [ "$status" -ne 0 ]; then
        echo "WARNING: pretext build $target exited with status $status; no PDFs in $web.  End of $log:" >&2
        tail -30 "$log" >&2
    elif grep -q '^! ' "$log"; then
        echo "WARNING: LaTeX reported an error in $target, so the PDF is probably truncated;" >&2
        echo "         no PDFs in $web.  From $log:" >&2
        grep -n -A3 '^! ' "$log" | head -40 >&2
    elif ! grep -q '^Output written on main.pdf' "$log"; then
        echo "WARNING: xelatex never reported 'Output written on main.pdf' for $target; no PDFs in $web." >&2
    elif [ -z "$built" ]; then
        echo "WARNING: no PDF in output/$target; no PDFs in $web." >&2
    else
        grep '^Output written on main.pdf' "$log" | tail -1
        cp "$built" "$web/$name"
        # One PDF per section, and pdfs.json for the buttons.  This never
        # fails the build either: a section it cannot cut gets no button.
        python3 scripts/split_section_pdfs.py "$web/$name" "$web" --title "$title" ||
            echo "WARNING: scripts/split_section_pdfs.py failed for $web; no PDF buttons there" >&2
    fi
}

place print-student output/web math53-linear-algebra.pdf "MATH 53 Linear Algebra"
place print output/full math53-linear-algebra-full.pdf "MATH 53 Linear Algebra (complete book)"

# The learning companion, in the complete book only (scripts/COMPANION.md):
# a "Learning companion" button on every page of full/ (search, hints,
# quizzes, checks, ...).  It searches the chapters listed after --chapters
# (the whole book, 1 to 10) and adds the teaching content of those that have a
# scripts/companion/content/chN.toml.  Like the PDFs it is an extra: if it
# cannot be built, full/ deploys without it.
echo "== learning companion -> output/full/companion"
python3 scripts/companion/build.py --site output/full --chapters 1 2 3 4 5 6 7 8 9 10 ||
    echo "WARNING: the learning companion was not built; full/ deploys without it" >&2
