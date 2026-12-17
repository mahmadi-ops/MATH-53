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
# Four more things are needed there:
#   - tlmgr installs only from a repository of its own TeX Live year, and the
#     default one (CTAN) serves the current year, so if installing from it
#     leaves a package missing, the frozen repository of the image's year is
#     used instead;
#   - whether a package is there is decided by finding one of its files with
#     kpsewhich, as LaTeX does, not by tlmgr's exit status: on December 17,
#     2026 a CTAN mirror served three packages whose checksums did not match
#     its own index, tlmgr skipped them and still exited with 0, and the
#     deploy went out without PDFs.  For the same reason the retry reinstalls;
#   - tlmgr has no time limit of its own, and on the same day a mirror that
#     stopped answering held a deploy for over ten minutes, so each attempt
#     is stopped after $LIMIT seconds (normally it takes about five);
#   - XeTeX finds "TeX Gyre Pagella" by name, through fontconfig, which does
#     not look into TinyTeX, so its TeX Gyre folder is added to fontconfig.
#
# Nothing here stops the deploy: if a step fails, the PDFs fail to build and
# scripts/build-site.sh deploys the web books without them, saying why.
# Locally (a full TeX Live) every file is found and nothing is installed.
set -u

PACKAGES="footnotehyper tex-gyre palatino mathpazo fpl"
# Files that LaTeX or XeTeX reads for the PDFs, from those packages in that
# order (mathpazo.sty itself is in psnfss, which the image has).
FILES="footnotehyper.sty texgyrepagella-regular.otf pplr7t.tfm uplr8a.pfb zplmr7m.tfm mathpazo.sty fplrc8a.pfb"
LIMIT=240

if ! command -v tlmgr > /dev/null; then
    echo "ci-latex-setup: no tlmgr, nothing to do"
    exit 0
fi

# The files of $FILES that kpsewhich does not find, separated by spaces.
missing() {
    local file gone=""
    for file in $FILES; do
        kpsewhich "$file" > /dev/null 2>&1 || gone="$gone $file"
    done
    echo "${gone# }"
}

# tlmgr install with its arguments, stopped after $LIMIT seconds.
install() {
    local status
    if command -v timeout > /dev/null; then
        timeout --kill-after=15 "$LIMIT" tlmgr install "$@"
    else
        tlmgr install "$@"
    fi
    status=$?
    if [ "$status" -eq 124 ] || [ "$status" -eq 137 ]; then
        echo "ci-latex-setup: tlmgr stopped after $LIMIT seconds" >&2
    fi
    return "$status"
}

year="$(tlmgr --version 2>/dev/null | sed -n 's/.*version \([0-9]\{4\}\).*/\1/p' | head -1)"
gone="$(missing)"
if [ -z "$gone" ]; then
    echo "ci-latex-setup: every file is there already; nothing to install"
else
    echo "ci-latex-setup: TeX Live $year; installing $PACKAGES"
    install $PACKAGES
    gone="$(missing)"
    if [ -n "$gone" ]; then
        archive="https://ftp.math.utah.edu/pub/tex/historic/systems/texlive/$year/tlnet-final"
        echo "ci-latex-setup: still missing $gone; reinstalling from the frozen repository of TeX Live $year, $archive"
        tlmgr option repository "$archive" && install --reinstall $PACKAGES
        gone="$(missing)"
    fi
    if [ -n "$gone" ]; then
        echo "WARNING: ci-latex-setup: still missing $gone; the PDFs will probably not build" >&2
    else
        echo "ci-latex-setup: every file is there"
    fi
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
