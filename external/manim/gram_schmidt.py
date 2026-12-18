"""Gram-Schmidt in three dimensions, and the same step in general.

For Section 10.4 of the MATH 53 notes, just before the theorem "Gram-Schmidt
Produces an Orthogonal Basis".  The screen has two halves:

  * top: the algorithm on the basis of the example "Gram-Schmidt, Seen in Three
    Dimensions", v1 = (2,0,0), v2 = (1,2,0), v3 = (1,1,2).  Each new vector is
    projected onto the subspace W_{k-1} already built, and the perpendicular
    remainder is moved to the origin, where it lies in the orthogonal complement
    of W_{k-1};
  * bottom: the same step in general notation, v_k = p_k + w_k with p_k in
    W_{k-1} and w_k in the orthogonal complement of W_{k-1}, first for k = 2,
    then for k = 3, then for every k, and the conclusion by induction.

The look is that of the book, not the black background of the earlier videos:
a white page, the panel of a theorem (wine border and title tab, pale wine
fill), the pale mustard of a remark for the conclusion, and in the pictures the
colours of the section's Asymptote figures: the given vectors v slate, the new
vectors w wine, the projections p mustard, the subspaces W olive.  The lettering
is set in Palatino (mathpazo), the LaTeX counterpart of the TeX Gyre Pagella
used by the book's web pages.

The picture is an orthographic projection computed here, with the camera of the
Asymptote figures, so arrows, dashes and labels stay flat and sharp while the
viewpoint moves slowly from side to side.

Render from the repository root (1920x1200 at 60 fps), then put the MP4 in
assets/videos/, with its index first so that it starts playing at once:

    manim -qh --disable_caching -o gram_schmidt_manim \
        assets/manim/gram_schmidt.py GramSchmidt
    ffmpeg -i media/videos/gram_schmidt/1200p60/gram_schmidt_manim.mp4 -c copy \
        -movflags +faststart assets/videos/gram_schmidt_manim.mp4

The still preview in assets/videos/previews/ is the last frame:

    ffmpeg -sseof -0.5 -i assets/videos/gram_schmidt_manim.mp4 \
        -frames:v 1 -q:v 3 assets/videos/previews/gram_schmidt_manim.jpg

All lettering is LaTeX (MathTex), so Pango is not needed.  dvisvgm is needed:
the rule of \\frac is lost when pdftocairo converts the PDF instead.
"""
import numpy as np
from manim import *

TEX = TexTemplate(
    tex_compiler="latex", output_format=".dvi",
    preamble="\n".join([
        r"\usepackage[T1]{fontenc}",
        r"\usepackage[sc]{mathpazo}",       # Palatino text and mathematics
        r"\usepackage{amsmath}",
        r"\usepackage{amssymb}",
        r"\newcommand{\R}{\mathbb{R}}",
        r"\newcommand{\Span}{\operatorname{Span}}",
        r"\newcommand{\proj}{\operatorname{proj}}",
    ]),
)
config.tex_template = TEX
config.background_color = WHITE

# The picture is 16:10.  Everything is drawn in the upper 16:9 part (heights -4 to 4);
# the strip below stays empty, because a browser lays the controls of a paused video
# over its lower edge, where the general statement and the conclusion are.
config.pixel_height = config.pixel_width * 10 // 32 * 2     # an even number
config.frame_height = config.frame_width * 10 / 16
STRIP = config.frame_height - 8

# ---- the book's colours -------------------------------------------------------
INK = ManimColor("#000000")
WINE = ManimColor("#5E011C")
WINE_TINT = ManimColor("#F9F3F4")           # the body of a theorem
OLIVE = ManimColor("#4A5D23")
DARK_OLIVE = ManimColor("#3A4A1C")          # the title of an example
MUSTARD = ManimColor("#876801")
GOLD = ManimColor("#E1AD01")                # the bar of a remark
GOLD_TINT = ManimColor("#FBF7E8")           # the body of a remark
SLATE = ManimColor("#404040")
NOTE = ManimColor("#606060")
AXIS = ManimColor("#8C8C8C")
COLOURS = {"v": SLATE, "w": WINE, "p": MUSTARD, "W": OLIVE, "P": WINE, "n": NOTE,
           "o": DARK_OLIVE}

# ---- the construction ----------------------------------------------------------
V1, V2, V3 = np.array([2., 0, 0]), np.array([1., 2, 0]), np.array([1., 1, 2])


def along(v, w):
    """The projection of v onto the line of w."""
    return np.dot(v, w) / np.dot(w, w) * w


W1 = V1
P2 = along(V2, W1)
W2 = V2 - P2
P3 = along(V3, W1) + along(V3, W2)
W3 = V3 - P3
ZERO = np.zeros(3)

# ---- the camera ------------------------------------------------------------------
CAMERA = np.array([4.5, -3.5, 3.0])         # as in the Asymptote figures
AZIMUTH = np.arctan2(CAMERA[1], CAMERA[0])
ELEVATION = np.arctan2(CAMERA[2], np.hypot(CAMERA[0], CAMERA[1]))
ORIGIN = np.array([-5.70, 0.92, 0.0])        # the origin of space, on screen
SCALE = 1.27                                # screen units per unit of space

LEFT_EDGE = -0.70                           # the statements at the top right
PANEL_TOP, PANEL_BOTTOM = -0.92, -3.84


def rich(*parts, size=32):
    """One line of mathematics.  A part is a string, or a pair (colour key, string)."""
    strings = [p if isinstance(p, str) else p[1] for p in parts]
    line = MathTex(*strings, r"\text{x}", font_size=size, color=INK)
    for k, p in enumerate(parts):
        if not isinstance(p, str):
            line[k].set_color(COLOURS[p[0]])
    # an x at the end tells where the baseline is, and is then removed
    baseline = line[-1].get_bottom()[1]
    line.remove(line[-1])
    line.drop = line.get_bottom()[1] - baseline
    return line


def put(line, x, y):
    """Left-align a line at x, with its baseline at the height y."""
    return line.move_to([x + line.width / 2, y + line.drop + line.height / 2, 0])


def out(*mobs):
    """Fade out in the first half of an animation ..."""
    return [FadeOut(m, rate_func=squish_rate_func(smooth, 0, 0.45)) for m in mobs]


def into(*mobs):
    """... and fade in during the second half, so that two texts never overlap."""
    return [FadeIn(m, rate_func=squish_rate_func(smooth, 0.5, 1)) for m in mobs]


def note(s, size=28):
    return rich(("n", r"\text{" + s + "}"), size=size)


def heading(s, size=34):
    return rich(("o", r"\textbf{" + s + "}"), size=size)


def dots(letter, colour, last):
    """w_1, ..., w_last as one part."""
    return (colour, rf"\vec{{{letter}}}_1, \ldots, \vec{{{letter}}}_{{{last}}}")


def coefficient(v, w):
    return rf"\frac{{\vec{{v}}_{{{v}}} \cdot \vec{{w}}_{{{w}}}}}" \
           rf"{{\vec{{w}}_{{{w}}} \cdot \vec{{w}}_{{{w}}}}}\,"


class GramSchmidt(Scene):
    # ==================================================================== picture
    def setup_picture(self):
        """The 3D picture is redrawn in every frame from a table of numbers in [0, 1]."""
        names = """axes v1 v2 v3 dim1 dim2 dim3 turn line1 drop2 square2 p2 rise2 slide2 w2name
                   comp1 plane2 drop3 square3 p3 halves rise3 slide3 w3name comp2 guide2 guide3
                   frame general""".split()
        self.state = {n: ValueTracker(0.0) for n in names}
        self.azimuth = ValueTracker(AZIMUTH)
        self.sway = 1.0

        def label(s, colour):
            return MathTex(s, font_size=34, color=colour)

        self.labels = {
            "v1": label(r"\vec{v}_1", SLATE), "w1=v1": label(r"\vec{w}_1 = \vec{v}_1", WINE),
            "w1": label(r"\vec{w}_1", WINE), "v2": label(r"\vec{v}_2", SLATE),
            "p2": label(r"\vec{p}_2", MUSTARD), "w2": label(r"\vec{w}_2", WINE),
            "v3": label(r"\vec{v}_3", SLATE), "p3": label(r"\vec{p}_3", MUSTARD),
            "w3": label(r"\vec{w}_3", WINE), "W1": label(r"W_1", OLIVE),
            "W1perp": label(r"W_1^{\perp}", WINE), "W2": label(r"W_2", OLIVE),
            "W2perp": label(r"W_2^{\perp}", WINE),
            "vk": label(r"\vec{v}_k", SLATE), "pk": label(r"\vec{p}_k", MUSTARD),
            "wk": label(r"\vec{w}_k", WINE), "wk-1": label(r"\vec{w}_{k-1}", WINE),
            "Wk-1": label(r"W_{k-1}", OLIVE), "Wk-1perp": label(r"W_{k-1}^{\perp}", WINE),
        }
        self.picture = VGroup()

        def redraw(picture):
            picture.submobjects = self.draw_picture().submobjects

        self.picture.add_updater(redraw)
        # a slow sway of the viewpoint, so that the picture reads as a solid one
        self.clock = 0.0

        def sway(tracker, dt):
            self.clock += dt
            tracker.set_value(AZIMUTH + self.sway * 9 * DEGREES * np.sin(TAU * self.clock / 16))

        self.azimuth.add_updater(sway)
        self.add(self.azimuth, *self.state.values(), self.picture)

    def project(self, p):
        a = self.azimuth.get_value()
        right = np.array([-np.sin(a), np.cos(a), 0])
        up = np.array([-np.sin(ELEVATION) * np.cos(a), -np.sin(ELEVATION) * np.sin(a),
                       np.cos(ELEVATION)])
        return ORIGIN + SCALE * np.array([np.dot(p, right), np.dot(p, up), 0.0])

    def draw_picture(self):
        s = {n: t.get_value() for n, t in self.state.items()}
        out = VGroup()
        P = self.project

        def path(points, colour, width, alpha=1.0):
            if alpha > 0.01:
                out.add(VMobject().set_points_as_corners([P(np.asarray(q)) for q in points])
                        .set_stroke(colour, width=width, opacity=alpha))

        def patch(points, colour, fill, alpha):
            if alpha > 0.01:
                out.add(Polygon(*[P(np.asarray(q)) for q in points])
                        .set_fill(colour, opacity=fill * alpha)
                        .set_stroke(colour, width=1.5, opacity=0.6 * alpha))

        def dashed(a, b, colour, width, grow=1.0, alpha=1.0, step=0.15, on=0.58):
            """Dashes fixed in space: their number does not change as the view turns."""
            if grow < 0.01 or alpha < 0.01:
                return
            a, b = np.asarray(a, float), np.asarray(b, float)
            count = max(1, int(round(np.linalg.norm(b - a) / step)))
            for k in range(count):
                t0, t1 = k / count, (k + on) / count
                if t0 < grow:
                    path([a + t0 * (b - a), a + min(t1, grow) * (b - a)], colour, width, alpha)

        def arrow(a, b, colour, width, grow=1.0, alpha=1.0, tip=0.23):
            if grow < 0.02 or alpha < 0.01:
                return
            a, b = np.asarray(a, float), np.asarray(b, float)
            start, end = P(a), P(a + grow * (b - a))
            length = np.linalg.norm(end - start)
            if length < 0.03:
                return
            d = (end - start) / length
            n = np.array([-d[1], d[0], 0])
            tip = min(tip, 0.6 * length)
            out.add(Line(start, end - 0.8 * tip * d)
                    .set_stroke(colour, width=width, opacity=alpha))
            out.add(Polygon(end, end - tip * d + 0.4 * tip * n, end - tip * d - 0.4 * tip * n)
                    .set_fill(colour, opacity=alpha).set_stroke(width=0))

        def tag(name, p, dx, dy, alpha=1.0):
            if alpha > 0.01:
                mob = self.labels[name].copy()
                mob.set_fill(opacity=alpha)
                mob.set_stroke(WHITE, width=6, opacity=0.85 * alpha, background=True)
                out.add(mob.move_to(P(np.asarray(p)) + np.array([dx, dy, 0])))

        special, general = max(0, 1 - 2 * s["general"]), max(0, 2 * s["general"] - 1)

        # ---- subspaces and axes, behind everything -------------------------------
        patch([(0, -.35, -.35), (0, 2.4, -.35), (0, 2.4, 1.35), (0, -.35, 1.35)],
              WINE, 0.10, s["comp1"])
        patch([(-.35, -.35, 0), (2.45, -.35, 0), (2.45, 2.45, 0), (-.35, 2.45, 0)],
              OLIVE, 0.17, s["plane2"])
        axes = s["axes"]
        for end, start in (((2.9, 0, 0), (-.5, 0, 0)), ((0, 2.8, 0), (0, -.5, 0)),
                           ((0, 0, 2.4), (0, 0, -.35))):
            path([start, end], AXIS, 1.5, axes)
        path([(-.5, 0, 0), (-.5 + 3.4 * s["line1"], 0, 0)], OLIVE, 5,
             0.75 * min(1, 5 * s["line1"]) * (1 - s["plane2"]))
        path([(0, 0, -.35), (0, 0, -.35 + 2.75 * s["comp2"])], WINE, 3,
             0.45 * min(1, 5 * s["comp2"]))

        # ---- thin guides -----------------------------------------------------------
        dashed(W2, V2, NOTE, 2, 1, s["guide2"], step=0.1)
        dashed(W3, V3, NOTE, 2, 1, s["guide3"], step=0.1)
        dashed(along(V3, W1), P3, MUSTARD, 2, 1, s["halves"], step=0.1)
        dashed(along(V3, W2), P3, MUSTARD, 2, 1, s["halves"], step=0.1)

        # ---- perpendiculars, dropped from the tip of v, with the right angle --------
        e1, e2, e3 = (w / np.linalg.norm(w) for w in (W1, W2, W3))
        d = 0.29
        fade2, fade3 = 1 - s["dim2"], 1 - s["dim3"]
        path([P2 + d * e1, P2 + d * e1 + d * e2, P2 + d * e2], INK, 2, s["square2"] * fade2)
        dashed(V2, P2, WINE, 4, s["drop2"], fade2)
        back = -P3 / np.linalg.norm(P3)
        path([P3 + d * back, P3 + d * back + d * e3, P3 + d * e3], INK, 2, s["square3"] * fade3)
        dashed(V3, P3, WINE, 4, s["drop3"], fade3)

        # ---- right angles of the finished frame --------------------------------------
        for a, b in ((e1, e2), (e1, e3), (e2, e3)):
            path([d * a, d * a + d * b, d * b], INK, 2, s["frame"])

        # ---- vectors ---------------------------------------------------------------
        first = interpolate_color(SLATE, WINE, s["turn"])
        arrow(ZERO, V2, SLATE, 5, s["v2"], fade2)
        arrow(ZERO, V1, first, 5 + 1.5 * s["turn"], s["v1"])
        arrow(ZERO, P2, MUSTARD, 6, s["p2"], fade2)
        arrow((1 - s["slide2"]) * P2, (1 - s["slide2"]) * P2 + W2, WINE, 6.5, s["rise2"])
        arrow(ZERO, P3, MUSTARD, 6, s["p3"], fade3)
        arrow(ZERO, V3, SLATE, 5, s["v3"], fade3)
        arrow((1 - s["slide3"]) * P3, (1 - s["slide3"]) * P3 + W3, WINE, 6.5, s["rise3"])
        out.add(Dot(P(ZERO), radius=0.055, color=INK).set_opacity(max(axes, 0)))

        # ---- labels ----------------------------------------------------------------
        tag("v1", V1, -.30, -.22, s["v1"] * max(0, 1 - 2 * s["turn"]))
        tag("w1=v1", V1, -.66, -.26, max(0, 2 * s["turn"] - 1) * (1 - s["dim1"]))
        tag("w1", V1, -.34, -.22, s["turn"] * s["dim1"])
        tag("W1", (2.9, 0, 0), .34, -.02, s["line1"] * (1 - s["plane2"]))
        tag("v2", V2, .33, .02, s["v2"] * fade2)
        tag("p2", P2, -.28, -.24, s["p2"] * fade2)
        tag("w2", W2, .36, .14, s["w2name"] * special)
        tag("wk-1", W2, .52, .14, s["w2name"] * general)
        tag("W1perp", (0, 2.4, 1.35), -.46, -.46, s["comp1"])
        tag("W2", (2.45, 2.45, 0), -.60, .03, s["plane2"] * special)
        tag("Wk-1", (2.45, 2.45, 0), -.78, .03, s["plane2"] * general)
        tag("v3", V3, .32, .12, s["v3"] * fade3 * special)
        tag("vk", V3, .32, .12, s["v3"] * fade3 * general)
        tag("p3", P3, .30, -.22, s["p3"] * fade3 * special)
        tag("pk", P3, .30, -.22, s["p3"] * fade3 * general)
        tag("w3", W3, -.36, -.02, s["w3name"] * special)
        tag("wk", W3, -.36, -.02, s["w3name"] * general)
        tag("W2perp", (0, 0, 2.4), .46, .02, s["comp2"] * special)
        tag("Wk-1perp", (0, 0, 2.4), .60, .02, s["comp2"] * general)
        return out

    def go(self, *animations, t=1.0, **targets):
        """Play animations together with changes of the picture."""
        self.settle()
        moves = [self.state[n].animate.set_value(v) for n, v in targets.items()]
        self.play(*animations, *moves, run_time=t)

    def settle(self):
        """Keep the picture last in the scene: what comes before it is drawn only once."""
        self.bring_to_front(self.azimuth, *self.state.values(), self.picture)

    def get_moving_and_static_mobjects(self, animations):
        """Manim lists the parts of a moving object once per animation.  The parts of the
        picture are replaced in every frame, so only the picture itself may be listed."""
        moving, static = super().get_moving_and_static_mobjects(animations)
        parts = {id(m) for m in self.picture.get_family()[1:]}
        return [m for m in moving if id(m) not in parts], static

    def hold(self, t):
        self.settle()
        self.wait(t)

    # ====================================================================== lines
    def panel(self):
        box = Rectangle(width=13.5, height=PANEL_TOP - PANEL_BOTTOM,
                        stroke_color=WINE, stroke_width=5, fill_color=WINE_TINT, fill_opacity=1)
        box.move_to([0, (PANEL_TOP + PANEL_BOTTOM) / 2, 0])
        words = MathTex(r"\textbf{In general}", font_size=32, color=WHITE)
        tab = Rectangle(width=words.width + 0.4, height=0.44, stroke_width=0,
                        fill_color=WINE, fill_opacity=1)
        tab.move_to([-6.35 + tab.width / 2, PANEL_TOP, 0])
        words.move_to(tab)
        return VGroup(box, tab, words)

    def split_row(self, k, prev):
        """v_k = p_k + w_k,  p_k in W_{k-1},  w_k in the orthogonal complement."""
        parts = rich(("v", rf"\vec{{v}}_{{{k}}}"), "=", ("p", rf"\vec{{p}}_{{{k}}}"), "+",
                     ("w", rf"\vec{{w}}_{{{k}}}"), r"\ \ \text{with}\ \ ",
                     ("p", rf"\vec{{p}}_{{{k}}}"), r"\in", ("W", rf"W_{{{prev}}}"),
                     r"\ \ \text{and}\ \ ",
                     ("w", rf"\vec{{w}}_{{{k}}}"), r"\in", ("P", rf"W_{{{prev}}}^{{\perp}}"))
        return put(parts, self.COLUMN, self.ROWS[2])

    def construct(self):
        # check the numbers before drawing anything
        assert np.allclose(W2, [0, 2, 0]) and np.allclose(P3, [1, 1, 0]) \
            and np.allclose(W3, [0, 0, 2])
        assert abs(W1 @ W2) + abs(W1 @ W3) + abs(W2 @ W3) < 1e-12

        self.camera.frame_center = DOWN * STRIP / 2
        self.COLUMN, LABEL = -4.0, -6.4
        self.ROWS = ROWS = [-1.54, -2.03, -2.52, -3.01, -3.58]
        X = LEFT_EDGE
        self.setup_picture()

        def row_label(s, y):
            return put(rich(("w", r"\textbf{" + s + "}"), size=31), LABEL, y)

        # ---- the basis ------------------------------------------------------------
        title = put(rich(r"\textbf{Gram--Schmidt in three dimensions}", size=38), X, 3.38)
        begin = put(rich(r"\text{Start with a basis }", ("v", r"\vec{v}_1, \vec{v}_2, \vec{v}_3"),
                         r"\text{ of } \R^3.", size=34), X, 2.56)
        begin_note = put(note("No two of these vectors are orthogonal."), X, 2.03)
        panel = self.panel()
        given = put(rich(dots("v", "v", "n"), r"\text{ form a basis of a subspace }", ("W", "W"),
                         r"\text{ of } \R^m,\ \text{ and }", ("W", r"W_k"), r"= \Span\{",
                         dots("v", "v", "k"), r"\}."), LABEL, ROWS[0])

        self.go(FadeIn(title), FadeIn(panel), axes=1, t=1.0)
        self.go(FadeIn(begin), v1=1, v2=1, v3=1, t=1.6)
        self.go(FadeIn(begin_note), t=0.5)
        self.hold(1.2)
        self.go(FadeIn(given), t=0.9)
        self.hold(2.4)

        # ---- step 1 -----------------------------------------------------------------
        head = put(heading("Step 1. Keep the first vector."), X, 2.56)
        first = put(rich(("w", r"\vec{w}_1"), "=", ("v", r"\vec{v}_1"), size=36), X, 1.92)
        first_note = put(rich(("W", r"W_1"), ("n", r"\text{ is the line spanned by }"),
                              ("w", r"\vec{w}_1"), ("n", r"\text{.}"), size=28), X, 1.38)
        base_label = row_label("Base case", ROWS[1])
        base = put(rich(("w", r"\vec{w}_1"), "=", ("v", r"\vec{v}_1"),
                        r"\text{ is nonzero, so it is an orthogonal basis of the line }",
                        ("W", "W_1"), "."), self.COLUMN, ROWS[1])
        self.go(*out(begin, begin_note), *into(head), v3=0, v2=0, t=1.1)
        self.go(FadeIn(first), turn=1, t=0.9)
        self.go(FadeIn(first_note), line1=1, t=0.9)
        self.go(FadeIn(base_label), FadeIn(base), t=0.8)
        self.hold(2.0)

        # ---- step 2 -----------------------------------------------------------------
        head2 = put(rich(("o", r"\textbf{Step 2. Project }"), ("v", r"\vec{v}_2"),
                         ("o", r"\textbf{ onto the line }"), ("W", "W_1"), ("o", r"\textbf{.}"),
                         size=34), X, 2.56)
        proj2 = put(rich(("p", r"\vec{p}_2"), "=", r"\proj_{W_1}", ("v", r"\vec{v}_2"), "=",
                         coefficient(2, 1), ("w", r"\vec{w}_1"), size=34), X, 1.76)
        keep2 = put(rich(r"\text{Keep the rest:}\quad", ("w", r"\vec{w}_2"), "=",
                         ("v", r"\vec{v}_2"), "-", ("p", r"\vec{p}_2"), size=34), X, 0.94)
        note2 = put(rich(("w", r"\vec{w}_2"), ("n", r"\text{ is perpendicular to the line: it lies in }"),
                         ("P", r"W_1^{\perp}"), ("n", r"\text{.}"), size=28), X, 0.42)
        step_label = row_label("Step 2", ROWS[2])
        split = self.split_row(2, 1)
        result = put(rich(("w", r"\vec{w}_1, \vec{w}_2"), r"\text{ form an orthogonal basis of }",
                          ("W", "W_2"), "."), self.COLUMN, ROWS[3])

        self.go(*out(head, first, first_note), *into(head2), v2=1, dim1=1, t=1.2)
        self.go(drop2=1, t=1.2)
        self.go(FadeIn(proj2), square2=1, p2=1, t=1.2)
        self.go(FadeIn(step_label), FadeIn(split[:9]), t=0.8)
        self.hold(1.4)
        self.go(FadeIn(keep2), rise2=1, t=1.0)
        self.go(slide2=1, comp1=1, t=1.8)
        self.go(FadeIn(note2), FadeIn(split[9:]), w2name=1, guide2=1, t=0.9)
        self.hold(2.2)
        self.go(FadeIn(result), comp1=0, plane2=1, t=1.2)
        self.hold(1.8)

        # ---- step 3 -----------------------------------------------------------------
        head3 = put(rich(("o", r"\textbf{Step 3. Project }"), ("v", r"\vec{v}_3"),
                         ("o", r"\textbf{ onto the plane }"), ("W", "W_2"), ("o", r"\textbf{.}"),
                         size=34), X, 2.56)
        proj3 = put(rich(("p", r"\vec{p}_3"), "=", r"\proj_{W_2}", ("v", r"\vec{v}_3"), "=",
                         coefficient(3, 1), ("w", r"\vec{w}_1"), "+",
                         coefficient(3, 2), ("w", r"\vec{w}_2"), size=34), X, 1.76)
        keep3 = put(rich(r"\text{Keep the rest:}\quad", ("w", r"\vec{w}_3"), "=",
                         ("v", r"\vec{v}_3"), "-", ("p", r"\vec{p}_3"), size=34), X, 0.94)
        note3 = put(rich(("w", r"\vec{w}_3"), ("n", r"\text{ is perpendicular to the plane: it lies in }"),
                         ("P", r"W_2^{\perp}"), ("n", r"\text{.}"), size=28), X, 0.42)
        step_label3 = row_label("Step 3", ROWS[2])
        split3 = self.split_row(3, 2)
        result3 = put(rich(("w", r"\vec{w}_1, \vec{w}_2, \vec{w}_3"),
                           r"\text{ form an orthogonal basis of }", ("W", "W_3"), "."),
                      self.COLUMN, ROWS[3])

        self.go(*out(head2, proj2, keep2, note2, split, result, step_label),
                *into(head3, step_label3), v3=1, dim2=1, guide2=0, t=1.3)
        self.go(drop3=1, t=1.2)
        self.go(FadeIn(proj3), square3=1, p3=1, halves=1, t=1.3)
        self.go(FadeIn(split3[:9]), t=0.8)
        self.hold(1.6)
        self.go(FadeIn(keep3), rise3=1, t=1.0)
        self.go(slide3=1, comp2=1, t=1.8)
        self.go(FadeIn(note3), FadeIn(split3[9:]), w3name=1, guide3=1, t=0.9)
        self.hold(2.0)

        # the finished frame
        done = put(rich(("w", r"\vec{w}_1, \vec{w}_2, \vec{w}_3"),
                        r"\text{ form an orthogonal basis of } \R^3.", size=34), X, 2.56)
        done_note = put(note("Every pair of them meets at a right angle."), X, 2.03)
        self.go(*out(head3, proj3, keep3, note3), *into(done, done_note, result3), dim3=1, halves=0, guide3=0, comp2=0, frame=1, t=1.2)
        self.hold(2.6)

        # ---- step k: the same picture, the same lines --------------------------------
        headk = put(rich(("o", r"\textbf{Step }k\textbf{. The same picture, for every }k\textbf{.}"),
                         size=34), X, 2.56)
        projk = put(rich(("p", r"\vec{p}_k"), "=", r"\proj_{W_{k-1}}", ("v", r"\vec{v}_k"), "=",
                         coefficient("k", 1), ("w", r"\vec{w}_1"), r"+ \cdots +",
                         coefficient("k", "k-1"), ("w", r"\vec{w}_{k-1}"), size=28), X, 1.76)
        keepk = put(rich(r"\text{Keep the rest:}\quad", ("w", r"\vec{w}_k"), "=",
                         ("v", r"\vec{v}_k"), "-", ("p", r"\vec{p}_k"), size=34), X, 0.94)
        notek = put(rich(("n", r"\text{The plane now stands for }"), ("W", "W_{k-1}"),
                         ("n", r"\text{, whatever its dimension.}"), size=28), X, 0.42)
        step_labelk = row_label("Inductive step", ROWS[2])
        splitk = self.split_row("k", "k-1")
        nonzero = rich(("w", r"\vec{w}_k"), ("n", r"\neq \vec{0}"),
                       ("n", r"\text{ since }"), ("v", r"\vec{v}_k"), ("n", r"\notin"),
                       ("W", "W_{k-1}"), size=28)
        put(nonzero, 6.45 - nonzero.width, ROWS[2])
        resultk = put(rich(r"\text{So }", ("w", r"\vec{w}_k"),
                           r"\text{ extends the orthogonal basis }", dots("w", "w", "k-1"),
                           r"\text{ of }", ("W", "W_{k-1}"), r"\text{ to one of }",
                           ("W", "W_k"), "."), self.COLUMN, ROWS[3])
        self.go(*out(done, done_note, result3), *into(headk),
                frame=0, dim3=0, general=1, guide3=1, comp2=1, t=1.2)
        self.go(*out(step_label3), *into(step_labelk),
                *[ReplacementTransform(a, b) for a, b in zip(split3, splitk)], t=1.2)
        self.go(FadeIn(projk), t=0.8)
        self.go(FadeIn(keepk), FadeIn(notek), t=0.8)
        self.hold(1.8)
        self.go(FadeIn(nonzero), t=0.7)
        self.hold(1.2)
        self.go(FadeIn(resultk), t=0.9)
        self.hold(3.0)

        # ---- induction ----------------------------------------------------------------
        headn = put(rich(("o", r"\textbf{Repeat for } k = 2, 3, \ldots, n\textbf{.}"), size=34), X, 2.56)
        chain = put(rich(("W", "W_1"), r"\ \to\ ", ("W", "W_2"), r"\ \to\ ", ("W", "W_3"),
                         r"\ \to\ ", r"\cdots", r"\ \to\ ", ("W", "W_n = W"), size=38), X, 1.84)
        chain_note = put(note("Each step starts from the basis that the last one built."), X, 1.24)
        final = rich(r"\textbf{By induction},\ ", dots("w", "w", "n"),
                     r"\text{ form an orthogonal basis of }", ("W", "W_n = W"), ".", size=34)
        put(final, -final.width / 2, ROWS[4])
        box = Rectangle(width=final.width + 0.6, height=0.52, stroke_color=GOLD, stroke_width=4,
                        fill_color=GOLD_TINT, fill_opacity=1).move_to([0, ROWS[4] + 0.10, 0])
        self.go(*out(headk, projk, keepk, notek), *into(headn), t=1.1)
        self.settle()
        self.play(LaggedStart(*[FadeIn(part) for part in chain], lag_ratio=0.45), run_time=3.0)
        self.go(FadeIn(chain_note), t=0.6)
        self.go(FadeIn(box), FadeIn(final), t=1.0)
        self.hold(5.0)
