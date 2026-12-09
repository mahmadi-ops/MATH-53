#!/usr/bin/env python3
"""Make the printed packet of a mini-project from its PreTeXt source.

    python3 scripts/make-project-packet.py                   # every project
    python3 scripts/make-project-packet.py counting-walks    # one of them

reads source/projects/proj-NAME.ptx and writes assets/projects/NAME-packet.pdf,
the file behind the "Print this project" button.  It needs xelatex, and the
figures of the project must have been built (see scripts/PROJECTS.md).

Every packet has the same 14 pages, so one Gradescope assignment, with one
outline, takes every project:

    1       cover: who led and who checked each part, signatures
    2       background
    3       Start Together
    4-13    Parts A to E, two pages each
    14      Finish Together

The script stops if a packet comes out with another number of pages.

What it reads besides the text:
  workspace="2in"         on a <task>: the space to write in.  What is left of a
                          page is shared out in the same proportions.
  <?packet newpage?>      between two tasks: the second page of a part starts here
  <?packet sage?>         in a <task>: a box for the line typed and its result
  <?packet web-only?>     the next element is left out of the packet
Sage cells are never printed.
"""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from lxml import etree

ROOT = Path(__file__).resolve().parent.parent
XML = '{http://www.w3.org/XML/1998/namespace}'
PF = '{https://prefigure.org}prefigure'
PAGES = 14
SITE = 'https://mahmadi-ops.github.io/MATH-53/projects/'

PREAMBLE = r'''
\documentclass[11pt]{article}
\usepackage[letterpaper,left=0.95in,right=0.95in,top=0.75in,bottom=0.85in,footskip=0.4in]{geometry}
\usepackage{amsmath,amssymb,mathpazo}
\usepackage[no-math]{fontspec}
\setmainfont{texgyrepagella}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]
\usepackage{xcolor,graphicx,array,tabularx,enumitem,fancyhdr,qrcode,lastpage}
\usepackage[most]{tcolorbox}
\usepackage[hidelinks,pdfusetitle]{hyperref}
\definecolor{olive}{HTML}{4A5D23}
\definecolor{olivepale}{HTML}{EDF0E6}
\definecolor{wine}{HTML}{5E011C}
\definecolor{winepale}{HTML}{F9F3F4}
\definecolor{rulegray}{HTML}{808080}
\newcommand{\R}{\mathbb{R}}
\setlength{\parindent}{0pt}\setlength{\parskip}{6pt plus 1pt}
\setlist{leftmargin=1.6em,itemsep=2pt,topsep=2pt,parsep=0pt}
\raggedbottom\frenchspacing
\pagestyle{fancy}\fancyhf{}\renewcommand{\headrulewidth}{0pt}
\newcommand{\blank}[1]{\leavevmode{\color{rulegray}\rule[-2pt]{#1}{0.5pt}}}
% #1 height, #2 share of what is left of the page
\newcommand{\workspace}[2]{\par\nopagebreak\vspace{#1 plus #2fill}}
\newcommand{\parthead}[2]{%
  \begin{tcolorbox}[enhanced,colback=olive,colframe=olive,coltext=white,arc=2pt,boxrule=0pt,
    left=8pt,right=8pt,top=5pt,bottom=5pt,after skip=7pt]%
    {\large\bfseries #1\hfill\normalsize\mdseries #2}\end{tcolorbox}}
\newcommand{\continued}[1]{{\color{olive}\bfseries #1, continued}\par\vspace{2pt}}
\newcommand{\task}[2]{\par\hangindent=1.9em\hangafter=1\makebox[1.9em][l]{\color{olive}\bfseries (#1)}#2\par}
\newtcolorbox{sagebox}{enhanced,colback=olivepale,colframe=olivepale,arc=2pt,boxrule=0pt,
    left=8pt,right=8pt,top=7pt,bottom=9pt,before skip=7pt,after skip=3pt}
\newcommand{\sagerecord}{\par\nopagebreak\begin{sagebox}\small
    \begin{tabularx}{\linewidth}{@{}l@{\hspace{8pt}}X@{}}
      \textbf{Sage}\quad I typed & \blank{\linewidth}\\[11pt]
      \hfill It returned & \blank{\linewidth}\\[11pt]
      & \blank{\linewidth}
    \end{tabularx}\end{sagebox}}
\newtcolorbox{thmbox}{enhanced,colback=winepale,colframe=wine,arc=1pt,boxrule=0.9pt,
    left=8pt,right=8pt,top=5pt,bottom=5pt,before skip=6pt,after skip=6pt}
'''


class Converter:
    """The part of PreTeXt that the projects use, as LaTeX."""

    def __init__(self, root):
        self.root = root
        self.ids = {e.get(XML + 'id'): e for e in root.iter() if e.get(XML + 'id')}

    @staticmethod
    def escape(text):
        for a, b in (('\\', r'\textbackslash '), ('&', r'\&'), ('%', r'\%'), ('#', r'\#'), ('_', r'\_'),
                     ('$', r'\$'), ('^', r'\^{}'), ('~', r'\~{}')):
            text = text.replace(a, b)
        return text.replace("'", '\u2019')

    def inline(self, element):
        out = [self.escape(re.sub(r'\s+', ' ', element.text or ''))]
        for child in element:
            out.append(self.one(child))
            out.append(self.escape(re.sub(r'\s+', ' ', child.tail or '')))
        # a citation leaves nothing behind, not even its space, nor a second period
        return re.sub(r'\. *\x00\.| *\x00', lambda m: '.' if m[0][0] == '.' else '', ''.join(out)).strip()

    @staticmethod
    def math(element):
        return re.sub(r'\s+', ' ', ''.join(element.itertext())).replace(r'\amp', '&').replace(
            r'\lt', '<').replace(r'\gt', '>').strip()

    def one(self, e):
        if not isinstance(e.tag, str):
            return ''
        tag = e.tag
        if tag == 'm':
            return '$' + self.math(e) + '$'
        if tag == 'md' and e.find('mrow') is not None:
            return (r'\begin{align*}' + r' \\ '.join(self.math(row) for row in e.findall('mrow'))
                    + r'\end{align*}')
        if tag == 'md':
            return r'\[' + self.math(e) + r'\]'
        if tag == 'em':
            return r'\emph{' + self.inline(e) + '}'
        if tag == 'term':
            return r'\textbf{' + self.inline(e) + '}'
        if tag == 'c':
            return r'\texttt{' + self.escape(e.text) + '}'
        if tag == 'q':
            return '\u201c' + self.inline(e) + '\u201d'
        if tag == 'ndash':
            return '\u2013'
        if tag == 'url':
            return self.inline(e)
        if tag == 'xref':
            return self.xref(e)
        if tag in ('ol', 'ul'):
            kind = 'enumerate' if tag == 'ol' else 'itemize'
            items = '\n'.join(r'\item ' + ' '.join(self.inline(p) for p in li.findall('p'))
                              for li in e.findall('li'))
            return f'\n\\begin{{{kind}}}\n{items}\n\\end{{{kind}}}\n'
        raise SystemExit(f'make-project-packet.py: <{tag}> is not handled yet (line {e.sourceline})')

    def xref(self, e):
        target = self.ids[e.get('ref')]
        if target.tag == 'biblio':
            return '\x00'
        if e.get('text') == 'title':
            return r'\emph{' + self.inline(target.find('title')) + '}'
        if e.get('text') == 'custom':
            page = r' (page~\pageref{' + e.get('ref') + '})' if target.tag == 'figure' else ''
            return self.inline(e) + page
        raise SystemExit(f'make-project-packet.py: give this <xref> text="custom" (line {e.sourceline})')

    def image(self, image, scale=1.0):
        """Built PreFigure diagram, at the share of the text width that the page uses."""
        label = image.find(PF).get('label')
        pdf = ROOT / 'generated-assets' / 'prefigure' / (label + '.pdf')
        width = float(image.get('width', '100%').rstrip('%')) / 100 * scale
        return r'\includegraphics[width=%.3f\linewidth]{%s}' % (width, pdf)

    def pre(self, e):
        """Text in which every character counts: one line of typewriter type for each line."""
        lines = e.text.strip('\n').split('\n')
        return r'{\small\ttfamily ' + r'\\ '.join(self.escape(line).replace(' ', '~') for line in lines) + r'\par}'

    def figure(self, e):
        label = r'\label{' + e.get(XML + 'id') + '}'
        row = e.find('sidebyside')
        if row is None:
            body = self.image(e.find('image'))
        else:
            cells = []
            for child, width in zip(row, row.get('widths').split()):
                share = float(width.rstrip('%')) / 100
                inner = (self.image(child) if child.tag == 'image' else
                         r'$\displaystyle ' + self.math(child.find('md')) + '$')
                cells.append(r'\begin{minipage}{%.2f\linewidth}\centering %s\end{minipage}' % (share, inner))
            body = r'\hfil '.join(cells)
        caption = self.inline(e.find('caption'))
        return (r'\begin{center}' + body + r'\phantomsection' + label + r'\\[3pt]{\small ' + caption
                + r'}\end{center}')

    def blocks(self, parent):
        """Everything in a division except its title, its tasks and what is for the web only."""
        out, skip = [], False
        for e in parent:
            if e.tag is etree.PI:
                skip = skip or (e.target == 'packet' and e.text.strip() == 'web-only')
                continue
            if not isinstance(e.tag, str) or e.tag in ('title', 'shorttitle', 'sage'):
                continue
            if skip:
                skip = False
                continue
            if e.tag == 'p':
                out.append(self.inline(e) + r'\par')
            elif e.tag == 'figure':
                out.append(self.figure(e))
            elif e.tag == 'pre':
                out.append(self.pre(e))
            elif e.tag == 'theorem':
                text = ' '.join(self.inline(p) for p in e.find('statement'))
                out.append(r'\begin{thmbox}{\color{wine}\bfseries Theorem (' + self.inline(e.find('title'))
                           + r').} \itshape ' + text + r'\end{thmbox}')
            elif e.tag == 'activity':
                out.append(self.tasks(e))
            else:
                raise SystemExit(f'make-project-packet.py: <{e.tag}> is not handled yet (line {e.sourceline})')
        return '\n\n'.join(out)

    def steps(self, division):
        """Only the numbered list of a division: the cover has no room for the rest."""
        return next(self.one(p.find('ol')) for p in division.findall('p') if p.find('ol') is not None)

    def tasks(self, activity):
        title = self.inline(activity.getparent().find('title'))
        out, letter = [], ord('a')
        for e in activity:
            if e.tag is etree.PI:
                if e.target == 'packet' and e.text.strip() == 'newpage':
                    out.append(r'\newpage\continued{' + title + '}')
                continue
            if e.tag != 'task':
                continue
            render = {'p': self.inline, 'pre': self.pre, 'figure': self.figure}
            text = r'\par '.join(render[c.tag](c) for c in e if c.tag in render)
            out.append(r'\task{%s}{%s}' % (chr(letter), text))
            if any(c.tag is etree.PI and c.text.strip() == 'sage' for c in e):
                out.append(r'\sagerecord')
            height = e.get('workspace')
            out.append(r'\workspace{%s}{%s}' % (height, height.rstrip('in')))
            letter += 1
        return '\n'.join(out)


def packet(name):
    document = etree.parse(str(ROOT / 'source' / 'projects.ptx'))
    document.xinclude()
    section = next(s for s in document.iter('section') if s.get(XML + 'id') == 'proj-' + name)
    c = Converter(section)
    due = re.search(r'on (.*?),? the last',
                    c.inline(next(p for p in document.iter('p') if p.get(XML + 'id') == 'projects-due')
                             ).replace(r'\emph{', '').replace('}', ''))[1]
    part = {re.sub(r'^.*?-', '', d.get(XML + 'id')): d for d in section.findall('subsection')}
    title = c.inline(section.find('title'))
    short = c.inline(section.find('shorttitle'))
    parts = [part['part-' + x] for x in 'abcde']
    url = SITE + 'proj-' + name + '.html'

    def heading(d):
        return c.inline(d.find('title'))

    out = [PREAMBLE, r'\title{%s: MATH 53 mini-project packet}\author{MATH 53, Santa Clara University}' % title,
           r'\fancyfoot[L]{\small\color{rulegray}MATH 53 \textperiodcentered\ %s}' % short,
           r'\fancyfoot[R]{\small\color{rulegray}Page \thepage\ of %d}' % PAGES,
           r'\begin{document}']

    # 1. the cover
    row = r'%s & \blank{\linewidth} & \blank{\linewidth} \\[9pt]'
    out += [r'{\color{olive}\bfseries MATH 53 Mini-Project}\hfill Due %s\par\vspace{4pt}' % due,
            r'\begin{minipage}[t]{0.79\linewidth}\vspace{0pt}{\LARGE\bfseries %s}\par\vspace{7pt}' % title,
            c.inline(section.find('introduction').find('p')) + r'\end{minipage}\hfill',
            r'\begin{minipage}[t]{0.17\linewidth}\vspace{0pt}\centering\qrcode[height=0.95in]{%s}\\[3pt]'
            r'{\footnotesize the project page,\\with Sage}\end{minipage}\par\vspace{8pt}' % url,
            r'{\large\bfseries\color{olive}How your group works}\par',
            c.steps(part['how']),
            r'\vspace{5pt}{\large\bfseries\color{olive}Who did what}\par\vspace{4pt}',
            r'\begin{tabularx}{\linewidth}{@{}l X X@{}}',
            r'\textbf{Part} & \textbf{Led by} & \textbf{Checked by} \\[4pt]']
    out += [row % heading(d) for d in parts]
    out += [r'\end{tabularx}\par\vspace{5pt}',
            r'{\large\bfseries\color{olive}Signatures}\par',
            'By signing, each of us confirms that this table is right and that we can explain any page of '
            'this packet.' + r'\par\vspace{7pt}',
            r'\begin{tabularx}{\linewidth}{@{}X@{\hspace{16pt}}X@{}}',
            r'\textbf{Name (as in Gradescope)} & \textbf{Signature} \\[9pt]']
    out += [r'\blank{\linewidth} & \blank{\linewidth} \\[13pt]'] * 5
    out += [r'\end{tabularx}', r'\newpage']

    # 2. the background
    for key, d in part.items():
        if key in ('how', 'start', 'finish', 'hand-in', 'further') or key.startswith('part-'):
            continue
        out += [r'{\large\bfseries\color{olive}%s}\par\vspace{-2pt}' % heading(d), c.blocks(d)]
    out.append(r'\newpage')

    # 3 to 13
    out += [r'\parthead{%s}{everyone \textperiodcentered\ 2 points}' % heading(part['start']), c.blocks(part['start']),
            r'\newpage']
    for d in parts:
        out += [r'\parthead{%s}{5 points}' % heading(d), r'Led by \blank{2.6in}\par', c.blocks(d),
                r'\begin{sagebox}\textbf{Checked by} \blank{2.3in}\quad \textbf{Initials} \blank{0.8in}\\[5pt]'
                r'{\small I redid one step, ran the Sage cells, and can explain this part.}\end{sagebox}',
                r'\newpage']

    # 14. the end
    out += [r'\parthead{%s}{everyone \textperiodcentered\ 3 points}' % heading(part['finish']), c.blocks(part['finish']),
            r'\begin{sagebox}{\bfseries %s}\small' % heading(part['hand-in']), c.blocks(part['hand-in']),
            r'\end{sagebox}', r'\end{document}']

    target = ROOT / 'assets' / 'projects' / (name + '-packet.pdf')
    target.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tex = Path(tmp) / 'packet.tex'
        tex.write_text('\n'.join(out))
        for _ in range(2):
            run = subprocess.run(['xelatex', '-interaction=nonstopmode', '-halt-on-error', tex.name],
                                 cwd=tmp, capture_output=True, text=True)
            if run.returncode:
                raise SystemExit(run.stdout[-3000:])
        pages = int(re.search(r'Output written on .*?\((\d+) page', run.stdout.replace('\n', ''))[1])
        overfull = re.findall(r'Overfull \\[hv]box \(([\d.]+)pt too (?:wide|high)', run.stdout)
        if '--keep' in sys.argv:
            (ROOT / 'logs').mkdir(exist_ok=True)
            shutil.copy(tex, ROOT / 'logs' / (name + '-packet.tex'))
        shutil.copy(Path(tmp) / 'packet.pdf', target)
    print(f'{target.relative_to(ROOT)}: {pages} pages' + (f', overfull by {overfull} pt' if overfull else ''))
    if pages != PAGES:
        raise SystemExit(f'A packet must have {PAGES} pages: change some workspace values and run this again.')


if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if not a.startswith('-')] or [
        f.stem[len('proj-'):] for f in sorted((ROOT / 'source' / 'projects').glob('proj-*.ptx'))]
    for each in names:
        packet(each)
