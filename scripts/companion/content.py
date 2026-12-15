"""The authored teaching content of the companion (content/ch*.toml).

Used by build.py.  Reads the TOML files of the searched chapters, checks
every reference against the units found in the book, and returns

  extra units   misconceptions and applications, searched with the notes
  content       what the page needs: topics, hints, quiz, prerequisites,
                relations, the map of connections (nodes and edges), and
                the explanation style of every unit

An entry that names an id the book does not have is left out, with a
warning, so that a renamed id in the book never breaks the build.
"""

import ast
import math
import re
import tomllib
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDER = HERE / "content"

# Predict–Explore–Explain: what the explorer can report, and the functions
# its formulas may use (the same as `compile` in site/explore.js).
EXPLORE_SHOWS = {"matrix", "images", "area", "lengths", "angle", "shape", "vectors",
                 "solutions", "target", "det", "residual", "orbit", "outputs"}
EXPLORE_FUNCTIONS = {"sin": math.sin, "cos": math.cos, "tan": math.tan, "sqrt": math.sqrt, "abs": abs}
EXPLORE_CONSTANTS = {"pi": math.pi, "deg": math.pi / 180}


def _formula(text, names):
    """A function of the parameters, or a ValueError if `text` uses anything
    the browser's evaluator does not have."""
    tree = ast.parse(str(text).replace("^", "**"), mode="eval")
    allowed = set(names) | set(EXPLORE_CONSTANTS)

    def check(node):
        if isinstance(node, ast.Expression):
            return check(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
            return
        if isinstance(node, ast.Name) and node.id in allowed:
            return
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            return check(node.operand)
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Pow)):
            check(node.left)
            check(node.right)
            return
        if (isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in EXPLORE_FUNCTIONS
                and len(node.args) == 1 and not node.keywords):
            return check(node.args[0])
        raise ValueError(f"{text!r} uses {ast.dump(node)[:40]}…, which the explorer does not understand")

    check(tree)
    code = compile(tree, "<formula>", "eval")
    return lambda env: float(eval(code, {"__builtins__": {}}, {**EXPLORE_FUNCTIONS, **EXPLORE_CONSTANTS, **env}))


def _explore_problem(e, ids, topic_keys):
    """What is wrong with a Predict–Explore–Explain activity, or None."""
    for key in ("id", "topic", "section", "title", "setup", "predict", "explore", "explain", "matrix", "params"):
        if key not in e:
            return f"no {key}"
    if e["topic"] not in topic_keys:
        return f"topic {e['topic']!r} is not a topic of the chapter"
    for q, what in ((e, "prediction"), (e.get("followup"), "follow-up")):
        if q is None:
            return "no follow-up question"
        if not (len(q.get("choices", [])) >= 2 and len(q.get("feedback", [])) == len(q["choices"])
                and 0 <= q.get("answer", -1) < len(q["choices"])):
            return f"the {what}'s choices, feedback and answer do not fit"
    if len(e["matrix"]) != 4:
        return "the matrix needs four entries, row by row"
    unknown = set(e.get("show", [])) - EXPLORE_SHOWS
    if unknown:
        return f"show has {sorted(unknown)}"
    picture = e.get("picture", "square")
    if picture not in ("square", "rows", "plain"):
        return f"picture {picture!r} is not square, rows or plain"
    if picture == "rows" and (len(e.get("rhs", [])) != 2 or "view" not in e):
        return "a row picture needs rhs (two formulas) and a view"
    if "view" in e:
        v = e["view"]
        if not (len(v) == 4 and all(isinstance(x, (int, float)) for x in v) and v[0] < v[1] and v[2] < v[3]):
            return "view is [xmin, xmax, ymin, ymax]"
    if "columns" in e and not (len(e["columns"]) == 2 and all(isinstance(c, str) and c for c in e["columns"])):
        return "columns are two names"
    for line in e.get("lines", []):
        if line.get("color", "mustard") not in ("mustard", "olive", "wine"):
            return "a line's color is mustard, olive or wine"
    for vec in e.get("vectors", []):
        if not (isinstance(vec.get("steps", 0), int) and 0 <= vec.get("steps", 0) <= 40):
            return "a vector's steps is a whole number from 0 to 40"
    if "target" in e.get("show", []) and not (e.get("vectors") and e.get("points")):
        return "show target needs a vector and a point"
    if "residual" in e.get("show", []) and not (e.get("vectors") and e.get("lines")):
        return "show residual needs a vector and a line"
    names = []
    for p in e["params"]:
        if not {"name", "label", "min", "max", "step", "start"} <= set(p):
            return f"parameter {p.get('name')!r} needs name, label, min, max, step and start"
        if not (p["min"] < p["max"] and p["step"] > 0 and p["min"] <= p["start"] <= p["max"]):
            return f"parameter {p['name']!r}: min, max, step or start do not fit"
        if not re.fullmatch(r"[a-z]", p["name"]) or p["name"] in names:
            return f"parameter {p['name']!r}: a name is one lower-case letter, used once"
        names.append(p["name"])
    formulas = list(e["matrix"])
    formulas += [x for line in e.get("lines", []) for x in line["through"]]
    formulas += [x for v in e.get("vectors", []) for x in v["at"]]
    formulas += list(e.get("rhs", []))
    formulas += [x for pt in e.get("points", []) for x in pt["at"]]
    try:
        functions = [_formula(f, names) for f in formulas]
        for corner in ("min", "start", "max"):
            env = {p["name"]: p[corner] for p in e["params"]}
            if not all(math.isfinite(f(env)) for f in functions):
                return f"a formula is not a number at the {corner} of the sliders"
    except (SyntaxError, ValueError, ZeroDivisionError, TypeError) as error:
        return f"formula: {error}"
    # Cases to find (site/explore.js): a label, and formulas in the sliders
    # and det that must be zero, nonzero, positive or negative.
    if not isinstance(e.get("cases_any_order", False), bool):
        return "cases_any_order is true or false"
    for case in e.get("cases", []):
        tests = [f for k in ("zero", "nonzero", "positive", "negative") for f in case.get(k, [])]
        if not (isinstance(case.get("label"), str) and case["label"]) or not tests or set(case) - {"label", "zero", "nonzero", "positive", "negative"}:
            return "a case is a label with formulas that are zero, nonzero, positive or negative"
        try:
            for f in tests:
                _formula(f, names + ["det"])
        except (SyntaxError, ValueError) as error:
            return f"case {case['label']!r}: {error}"
    return None

STYLE_BY_KIND = {
    "proof": "rigorous",
    "theorem": "rigorous",
    "figure": "geometric",
    "remark": "intuitive",
    "passage": "intuitive",
    "misconception": "intuitive",
    "application": "intuitive",
    "definition": "algebraic",
    "example": "algebraic",
}

GRAPH_KINDS = {"definition", "theorem", "remark", "example", "figure", "passage"}


# What the browser gets of a [[construct]] entry (never its sample answer).
# A counterexample task has a false claim; an example to construct
# (kind = "example", id exN-...) has none.
CONSTRUCT_TEXTS = ("id", "title", "claim", "task", "hint", "success")
EXAMPLE_TEXTS = ("id", "title", "task", "hint", "success")


def _strip_math(text):
    return " ".join(re.sub(r"\\[()\[\]]", " ", text).split())


def load(chapters, units, warn):
    """(extra_units, content) for the chapters that have a content file."""
    ids = {u["id"] for u in units}
    by_id = {}
    for u in units:
        by_id.setdefault(u["id"], u)

    content = {"topics": [], "hints": {}, "quiz": [], "prerequisites": {}, "relations": [],
               "misconceptions": [], "applications": [], "explore": [], "construct": [], "styles": {}, "graph": {}}
    extra = []

    sections_known = {u.get("sec") for u in units}

    def known(ref, where):
        if ref in ids:
            return True
        warn(f"{where}: no unit {ref!r} in the book; left out")
        return False

    for chapter in chapters:
        path = FOLDER / f"ch{chapter}.toml"
        if not path.exists():
            continue
        data = tomllib.loads(path.read_text(encoding="utf-8"))
        name = path.name

        topic_keys = set()
        for t in data.get("topic", []):
            t = dict(t)
            if any(x["key"] == t["key"] for x in content["topics"]):
                warn(f"{name} topic {t['key']!r}: the key is used by another chapter; left out")
                continue
            t["units"] = [r for r in t.get("units", []) if known(r, f"{name} topic {t['key']}")]
            t["chapter"] = int(chapter)
            content["topics"].append(t)
            topic_keys.add(t["key"])

        for h in data.get("hint", []):
            if known(h["example"], f"{name} hint") and len(h.get("hints", [])) >= 2:
                content["hints"][h["example"]] = h["hints"][:2]

        for q in data.get("quiz", []):
            ok = (len(q.get("choices", [])) >= 2 and len(q.get("feedback", [])) == len(q["choices"])
                  and 0 <= q.get("answer", -1) < len(q["choices"]) and q.get("topic") in topic_keys)
            if not ok:
                warn(f"{name} quiz {q.get('id')}: choices, feedback, answer or topic do not fit; left out")
                continue
            q = dict(q)
            if "hint" in q and not (isinstance(q["hint"], str) and q["hint"].strip()):
                warn(f"{name} quiz {q['id']}: the hint is not a nonempty string; left out")
                q.pop("hint")
            q["review"] = [r for r in q.get("review", []) if known(r, f"{name} quiz {q['id']}")]
            q["chapter"] = int(chapter)
            content["quiz"].append(q)
        quiz_ids = {q["id"] for q in content["quiz"]}
        for q in content["quiz"]:
            if q.get("followup") and q["followup"] not in quiz_ids:
                warn(f"{name} quiz {q['id']}: follow-up {q['followup']!r} not found")
                q.pop("followup")

        # Construct a counterexample: the wording of each task.  Its fields
        # and conditions are in site/construct.js, by the same id (checked
        # by content-test.py).  The sample answer stays here: it is for the
        # instructor and the tests, and is not sent to the browser.
        for c in data.get("construct", []):
            kind = c.get("kind", "counterexample")
            wanted = EXAMPLE_TEXTS if kind == "example" else CONSTRUCT_TEXTS
            texts = all(isinstance(c.get(k), str) and c[k].strip() for k in wanted)
            prefix = "ex" if kind == "example" else "cx"
            if not (texts and kind in ("example", "counterexample") and c.get("topic") in topic_keys and re.fullmatch(prefix + r"\d+-[a-z0-9-]+", c["id"])):
                warn(f"{name} construct {c.get('id')}: a text is missing, or the id, kind or topic does not fit; left out")
                continue
            entry = {k: c[k] for k in wanted}
            entry["kind"] = kind
            entry["topic"] = c["topic"]
            entry["review"] = [r for r in c.get("review", []) if known(r, f"{name} construct {c['id']}")]
            entry["chapter"] = int(chapter)
            content["construct"].append(entry)

        for m in data.get("misconception", []):
            m = dict(m)
            m["refs"] = [r for r in m.get("refs", []) if known(r, f"{name} misconception {m['id']}")]
            content["misconceptions"].append(m)
            first = by_id.get(m["refs"][0]) if m["refs"] else None
            extra.append({
                "id": m["id"], "kind": "misconception", "label": "Common misconception",
                "title": "", "page": first["page"] if first else "", "sec": first.get("sec", "") if first else "",
                "section": first["section"] if first else "", "where": "",
                "html": "", "text": f"{m['claim']} {m['truth']}", "refs": m["refs"],
                "claim": m["claim"], "truth": m["truth"], "counterexample": m.get("counterexample", ""),
                "topic": m.get("topic", ""),
            })

        for a in data.get("application", []):
            a = dict(a)
            a["refs"] = [r for r in a.get("refs", []) if known(r, f"{name} application {a['id']}")]
            content["applications"].append(a)
            first = by_id.get(a["refs"][0]) if a["refs"] else None
            extra.append({
                "id": a["id"], "kind": "application", "label": "Application", "title": a["title"],
                "page": first["page"] if first else "", "sec": first.get("sec", "") if first else "",
                "section": first["section"] if first else "", "where": "",
                "html": "", "text": a["text"], "refs": a["refs"], "body": a["text"],
            })

        for e in data.get("explore", []):
            problem = _explore_problem(e, ids, topic_keys)
            if not problem and e["section"] not in sections_known:
                problem = f"no section {e['section']!r} in the searched chapters"
            if problem:
                warn(f"{name} explore {e.get('id')}: {problem}; left out")
                continue
            e = dict(e)
            e["refs"] = [r for r in e.get("refs", []) if known(r, f"{name} explore {e['id']}")]
            e["followup"] = dict(e["followup"])
            e["followup"]["review"] = [r for r in e["followup"].get("review", []) if known(r, f"{name} explore {e['id']}")]
            e["chapter"] = int(chapter)
            content["explore"].append(e)

        for p in data.get("prerequisite", []):
            needs = []
            for n in p.get("needs", []):
                if "id" in n and not known(n["id"], f"{name} prerequisite {p['section']}"):
                    continue
                needs.append(n)
            content["prerequisites"][p["section"]] = needs

        for r in data.get("relation", []):
            r = dict(r)
            r["items"] = [i for i in r.get("items", []) if "id" not in i or known(i["id"], f"{name} relation {r['title']}")]
            if len(r["items"]) >= 2:
                content["relations"].append(r)

        for style, listed in data.get("styles", {}).items():
            for ref in listed:
                if known(ref, f"{name} styles"):
                    content["styles"][ref] = style

    # Every unit gets a style: the authored one, or the guess from its kind.
    for u in list(units) + extra:
        content["styles"].setdefault(u["id"], STYLE_BY_KIND.get(u["kind"], "algebraic"))

    # Prerequisites found from cross-references into earlier chapters.
    sections = {}
    for u in units:
        sections.setdefault(u.get("sec", ""), []).append(u)
    chapter_of = {}
    for u in units:
        m = re.match(r"(\d+)", u.get("section", ""))
        if m:
            chapter_of[u["id"]] = int(m.group(1))
    auto = {}
    for sec, members in sections.items():
        own = {u["id"] for u in members}
        here = min((chapter_of.get(u["id"], 99) for u in members), default=99)
        found = []
        for u in members:
            for r in u.get("refs", []):
                if r in own or r in found or r not in by_id:
                    continue
                if chapter_of.get(r, 99) < here or (chapter_of.get(r) == here and by_id[r].get("sec") != sec):
                    found.append(r)
        auto[sec] = found
    content["prerequisites_auto"] = auto

    # The map of connections: nodes and edges from cross-references, proofs
    # and the authored relations.
    nodes, edges = {}, []
    for u in units:
        if u["kind"] not in GRAPH_KINDS or u.get("facet"):
            continue
        nodes[u["id"]] = {"label": u["label"], "title": u["title"], "kind": u["kind"], "page": u["page"]}
    for u in units:
        if u.get("facet"):
            continue
        source = u.get("anchor_parent") if u["kind"] == "proof" else u["id"]
        if source not in nodes:
            continue
        for r in u.get("refs", []):
            if r in nodes and r != source:
                edges.append([source, r, "uses"])
    for rel in content["relations"]:
        item_ids = [i["id"] for i in rel["items"] if "id" in i and i["id"] in nodes]
        for a, b in zip(item_ids, item_ids[1:]):
            edges.append([a, b, "equivalent" if rel["kind"] == "equivalent" else "leads-to"])
    seen, unique = set(), []
    for e in edges:
        key = (e[0], e[1], e[2])
        if key not in seen:
            seen.add(key)
            unique.append(e)
    content["graph"] = {"nodes": nodes, "edges": unique}
    return extra, content
