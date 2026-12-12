#!/usr/bin/env bash
# Prepare the LaTeX of the CI image for the PDFs of the notes.
#
# The workflows build in pretextbook/pretext-full:1.9, whose TinyTeX (TeX
# Live 2025) lacks a few packages that the print builds need: footnotehyper,
# which PreTeXt 2.56 loads in every PDF, and the fonts of the book's
# latex-image preamble (source/main.ptx), TeX Gyre Pagella and mathpazo's
# Palatino.  Found on a scratch branch in December 2026, by building both
# PDF targets in the image and installing what each failure named.
#
# Two more things are needed there:
#   - tlmgr installs only from a repository of its own TeX Live year, and the
#     default one (CTAN) serves the current year, so if installing from it
#     fails, the frozen repository of the image's year is used instead;
#   - XeTeX finds "TeX Gyre Pagella" by name, through fontconfig, which does
#     not look into TinyTeX, so its TeX Gyre folder is added to fontconfig.
#
# Nothing here stops the deploy: if a step fails, the PDFs fail to build and
# scripts/build-site.sh deploys the web books without them, saying why.
# Locally (a full TeX Live) there is nothing to do; do not run it there.
set -u

PACKAGES="footnotehyper tex-gyre palatino mathpazo fpl"

if ! command -v tlmgr > /dev/null; then
    echo "ci-latex-setup: no tlmgr, nothing to do"
    exit 0
fi

year="$(tlmgr --version 2>/dev/null | sed -n 's/.*version \([0-9]\{4\}\).*/\1/p' | head -1)"
echo "ci-latex-setup: TeX Live $year; installing $PACKAGES"
if ! tlmgr install $PACKAGES; then
    archive="https://ftp.math.utah.edu/pub/tex/historic/systems/texlive/$year/tlnet-final"
    echo "ci-latex-setup: retrying from the frozen repository of TeX Live $year, $archive"
    tlmgr option repository "$archive" &&
        tlmgr install $PACKAGES ||
        echo "WARNING: ci-latex-setup: could not install $PACKAGES; the PDFs will probably not build" >&2
fi

gyre="$(kpsewhich -var-value TEXMFDIST 2>/dev/null)/fonts/opentype/public/tex-gyre"
if [ -d "$gyre" ] && [ -d /etc/fonts/conf.d ] && command -v fc-cache > /dev/null; then
    printf '<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig><dir>%s</dir></fontconfig>\n' \
        "$gyre" > /etc/fonts/conf.d/09-tinytex-tex-gyre.conf
    fc-cache -f > /dev/null
fi
if fc-list 2> /dev/null | grep -q "TeX Gyre Pagella"; then
    echo "ci-latex-setup: fontconfig sees TeX Gyre Pagella"
else
    echo "WARNING: ci-latex-setup: fontconfig does not see TeX Gyre Pagella; the PDFs will probably not build" >&2
fi
exit 0
